/**
 * src/controllers/report.controller.js — Report Controller
 * Generates PDF traffic reports using pdfkit, stores them in MongoDB,
 * and streams them back on download requests.
 */

const PDFDocument = require('pdfkit');
const Prediction  = require('../models/Prediction');
const Report      = require('../models/Report');

// ── PDF Branding Constants ────────────────────────────────────────────────────
const BRAND_COLOR   = '#1a56db'; // primary blue
const ACCENT_COLOR  = '#ff6b35'; // orange accent
const TEXT_DARK     = '#1f2937';
const TEXT_MUTED    = '#6b7280';

// ── Helper: Build PDF Buffer ──────────────────────────────────────────────────
const buildPdfBuffer = (title, stats, topZones, recentPredictions) => {
  return new Promise((resolve, reject) => {
    const doc    = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks = [];

    doc.on('data',  (chunk) => chunks.push(chunk));
    doc.on('end',   () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // ── Cover / Header ────────────────────────────────────────────────────
    doc
      .fontSize(28)
      .fillColor(BRAND_COLOR)
      .font('Helvetica-Bold')
      .text('🚦 NammaTraffic AI', { align: 'center' })
      .moveDown(0.5);

    doc
      .fontSize(18)
      .fillColor(TEXT_DARK)
      .text(title, { align: 'center' })
      .moveDown(0.3);

    doc
      .fontSize(11)
      .fillColor(TEXT_MUTED)
      .font('Helvetica')
      .text(`Generated: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`, { align: 'center' })
      .moveDown(1.5);

    // Divider
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(BRAND_COLOR).lineWidth(2).stroke().moveDown(1);

    // ── Summary Statistics ────────────────────────────────────────────────
    doc
      .fontSize(14)
      .fillColor(BRAND_COLOR)
      .font('Helvetica-Bold')
      .text('Summary Statistics')
      .moveDown(0.5);

    const statsRows = [
      ['Total Predictions',    stats.totalPredictions.toString()],
      ['Average Demand',       `${stats.avgDemand} units`],
      ['Peak Demand',          `${stats.peakDemand} units`],
      ['Critical Risk Count',  stats.riskDistribution.Critical.toString()],
      ['High Risk Count',      stats.riskDistribution.High.toString()],
    ];

    statsRows.forEach(([label, value]) => {
      doc
        .fontSize(11)
        .fillColor(TEXT_DARK)
        .font('Helvetica-Bold')
        .text(`${label}: `, { continued: true })
        .font('Helvetica')
        .fillColor(TEXT_MUTED)
        .text(value);
    });

    doc.moveDown(1);

    // ── Risk Distribution ─────────────────────────────────────────────────
    doc
      .fontSize(14)
      .fillColor(BRAND_COLOR)
      .font('Helvetica-Bold')
      .text('Risk Distribution')
      .moveDown(0.5);

    const riskColors = {
      Low:      '#22c55e',
      Medium:   '#f59e0b',
      High:     '#f97316',
      Critical: '#ef4444',
    };

    Object.entries(stats.riskDistribution).forEach(([level, count]) => {
      doc
        .fontSize(11)
        .fillColor(riskColors[level] || TEXT_DARK)
        .font('Helvetica-Bold')
        .text(`${level}: `, { continued: true })
        .font('Helvetica')
        .fillColor(TEXT_MUTED)
        .text(`${count} predictions`);
    });

    doc.moveDown(1);

    // ── Top Zones ─────────────────────────────────────────────────────────
    if (topZones && topZones.length > 0) {
      doc
        .fontSize(14)
        .fillColor(BRAND_COLOR)
        .font('Helvetica-Bold')
        .text('Top Congested Zones')
        .moveDown(0.5);

      // Table header
      const tableTop  = doc.y;
      const colWidths = [200, 100, 100, 100];
      const headers   = ['Geohash', 'Avg Demand', 'Predictions', 'Risk Level'];

      doc.fontSize(10).font('Helvetica-Bold').fillColor(BRAND_COLOR);
      let xOffset = 50;
      headers.forEach((h, i) => {
        doc.text(h, xOffset, tableTop, { width: colWidths[i], align: 'left' });
        xOffset += colWidths[i];
      });

      doc.moveDown(0.3);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e5e7eb').lineWidth(0.5).stroke().moveDown(0.3);

      // Table rows
      topZones.forEach((zone, idx) => {
        const rowY  = doc.y;
        xOffset     = 50;
        const rowData = [
          zone.geohash,
          (zone.avgDemand || 0).toFixed(1),
          (zone.count || '—').toString(),
          zone.riskLevel || '—',
        ];

        doc
          .fontSize(9)
          .font('Helvetica')
          .fillColor(idx % 2 === 0 ? TEXT_DARK : TEXT_MUTED);

        rowData.forEach((cell, i) => {
          doc.text(cell, xOffset, rowY, { width: colWidths[i], align: 'left' });
          xOffset += colWidths[i];
        });

        doc.moveDown(0.4);
      });
    }

    doc.moveDown(1);

    // ── Recent Predictions ────────────────────────────────────────────────
    if (recentPredictions && recentPredictions.length > 0) {
      doc
        .fontSize(14)
        .fillColor(BRAND_COLOR)
        .font('Helvetica-Bold')
        .text('Recent Predictions (last 10)')
        .moveDown(0.5);

      recentPredictions.slice(0, 10).forEach((p, idx) => {
        doc
          .fontSize(9)
          .font('Helvetica')
          .fillColor(TEXT_DARK)
          .text(
            `${idx + 1}. ${p.geohash} — ${p.day} ${p.timestamp}:00 — Demand: ${p.predictedDemand?.toFixed(1)} — ${p.riskLevel}`,
            { indent: 10 }
          );
      });
    }

    doc.moveDown(1.5);

    // ── Footer ────────────────────────────────────────────────────────────
    doc
      .fontSize(9)
      .fillColor(TEXT_MUTED)
      .font('Helvetica')
      .text(
        'This report was automatically generated by NammaTraffic AI. For queries, contact your system administrator.',
        { align: 'center' }
      );

    doc.end();
  });
};

// ── Controller: Generate Report ───────────────────────────────────────────────
/**
 * POST /api/reports/generate
 * Body: { title?, type? }
 */
const generateReport = async (req, res, next) => {
  try {
    const userId   = req.user._id;
    const title    = req.body.title    || `Traffic Report — ${new Date().toLocaleDateString('en-IN')}`;
    const type     = req.body.type     || 'custom';

    // ── Collect Data ───────────────────────────────────────────────────
    const [predictions, topZonesAgg, statsAgg] = await Promise.all([
      Prediction.find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select('geohash day timestamp predictedDemand riskLevel weather roadType createdAt'),

      Prediction.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id:       '$geohash',
            avgDemand: { $avg: '$predictedDemand' },
            count:     { $sum: 1 },
            riskLevel: { $last: '$riskLevel' },
          },
        },
        { $sort: { avgDemand: -1 } },
        { $limit: 10 },
        { $project: { geohash: '$_id', avgDemand: 1, count: 1, riskLevel: 1, _id: 0 } },
      ]),

      Prediction.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id:           null,
            avgDemand:     { $avg: '$predictedDemand' },
            peakDemand:    { $max: '$predictedDemand' },
            totalCount:    { $sum: 1 },
            lowCount:      { $sum: { $cond: [{ $eq: ['$riskLevel', 'Low'] },      1, 0] } },
            mediumCount:   { $sum: { $cond: [{ $eq: ['$riskLevel', 'Medium'] },   1, 0] } },
            highCount:     { $sum: { $cond: [{ $eq: ['$riskLevel', 'High'] },     1, 0] } },
            criticalCount: { $sum: { $cond: [{ $eq: ['$riskLevel', 'Critical'] }, 1, 0] } },
          },
        },
      ]),
    ]);

    const statsRaw = statsAgg[0] || {};
    const stats = {
      totalPredictions: statsRaw.totalCount    || 0,
      avgDemand:        parseFloat((statsRaw.avgDemand  || 0).toFixed(2)),
      peakDemand:       parseFloat((statsRaw.peakDemand || 0).toFixed(2)),
      riskDistribution: {
        Low:      statsRaw.lowCount      || 0,
        Medium:   statsRaw.mediumCount   || 0,
        High:     statsRaw.highCount     || 0,
        Critical: statsRaw.criticalCount || 0,
      },
    };

    // ── Generate PDF ────────────────────────────────────────────────────
    const pdfBuffer = await buildPdfBuffer(title, stats, topZonesAgg, predictions);

    // ── Save to DB ──────────────────────────────────────────────────────
    const report = await Report.create({
      userId,
      title,
      type,
      dataSnapshot: { stats, topZones: topZonesAgg },
      pdfBuffer,
    });

    res.status(201).json({
      success: true,
      reportId: report._id,
      title:    report.title,
      type:     report.type,
      message:  'Report generated successfully. Use the download endpoint to retrieve the PDF.',
      createdAt: report.createdAt,
    });
  } catch (err) {
    next(err);
  }
};

// ── Controller: List Reports ──────────────────────────────────────────────────
/**
 * GET /api/reports
 */
const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-pdfBuffer -dataSnapshot'); // exclude heavy fields from list

    res.status(200).json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Download Report PDF ──────────────────────────────────────────
/**
 * GET /api/reports/:id/download
 */
const downloadReport = async (req, res, next) => {
  try {
    const report = await Report.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found.',
      });
    }

    // Stream the stored PDF buffer
    const filename = `${report.title.replace(/[^a-z0-9]/gi, '_')}.pdf`;
    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length':       report.pdfBuffer.length,
    });

    res.end(report.pdfBuffer);
  } catch (err) {
    next(err);
  }
};

module.exports = { generateReport, getReports, downloadReport };
