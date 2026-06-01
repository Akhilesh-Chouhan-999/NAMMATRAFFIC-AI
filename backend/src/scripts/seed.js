/**
 * backend/src/scripts/seed.js — Database Seeding Script
 * Clears database collections and populates mock records for NammaTraffic AI.
 * 
 * Usage:
 *   cd backend
 *   node src/scripts/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Prediction = require('../models/Prediction');
const SimulationResult = require('../models/SimulationResult');
const Analytics = require('../models/Analytics');

// Mock data helpers
const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const roadTypes = ['Residential', 'Main Road', 'Highway', 'Junction', 'Market Area'];
const weatherConditions = ['Clear', 'Cloudy', 'Rainy', 'Heavy Rain', 'Fog'];
const geohashes = ['qp02z1', 'qp02zt', 'qp08bj', 'qp08gt', 'qp09ms', 'qp09mt', 'qp03y2', 'qp03yk', 'qp02w8', 'qp08cd'];
const locations = {
  'qp02z1': 'Koramangala 5th Block',
  'qp02zt': 'HSR Layout Sector 3',
  'qp08bj': 'Indiranagar 100ft Road',
  'qp08gt': 'Whitefield ITPL',
  'qp09ms': 'Hebbal Flyover',
  'qp09mt': 'Manyata Tech Park',
  'qp03y2': 'MG Road Metro',
  'qp03yk': 'Majestic Bus Stand',
  'qp02w8': 'Jayanagar 4th Block',
  'qp08cd': 'Marathahalli Bridge',
};

const getRiskInfo = (demand) => {
  if (demand < 0.30) {
    return { level: 'Low', color: '#22c55e', emoji: '🟢' };
  } else if (demand < 0.55) {
    return { level: 'Medium', color: '#eab308', emoji: '🟡' };
  } else if (demand < 0.75) {
    return { level: 'High', color: '#f97316', emoji: '🟠' };
  } else {
    return { level: 'Critical', color: '#ef4444', emoji: '🔴' };
  }
};

const generateShapValues = (inputs, demand) => {
  const shap = {
    'Hour of Day': (inputs.timestamp >= 8 && inputs.timestamp <= 10) || (inputs.timestamp >= 17 && inputs.timestamp <= 20) ? 0.15 : -0.05,
    'Weather Condition': inputs.weather === 'Rainy' || inputs.weather === 'Heavy Rain' ? 0.12 : -0.03,
    'Road Type': inputs.roadType === 'Highway' || inputs.roadType === 'Junction' ? 0.08 : -0.02,
    'Large Vehicles': inputs.largeVehicles > 30 ? 0.05 : -0.01,
    'Landmarks': inputs.landmarks > 2 ? 0.04 : 0.0,
    'Temperature': inputs.temperature > 30 ? 0.02 : -0.01,
  };
  return shap;
};

const generateRecommendations = (inputs, demand) => {
  const recommendations = [];
  const risk = getRiskInfo(demand).level;

  if (risk === 'Critical') {
    recommendations.push(
      'Deploy traffic police immediately at intersection',
      'Activate adaptive signal control system',
      'Issue public congestion alert via BMTC/BMRCL apps',
      'Restrict heavy commercial vehicles entry'
    );
  } else if (risk === 'High') {
    recommendations.push(
      'Increase traffic signal cycle time by 20-30 seconds',
      'Alert nearest traffic control station',
      'Recommend alternate routes via Variable Message Signs'
    );
  } else if (risk === 'Medium') {
    recommendations.push(
      'Issue precautionary advisory to commuters',
      'Monitor zone every 15 minutes'
    );
  } else {
    recommendations.push(
      'No immediate action required',
      'Continue standard monitoring cycle'
    );
  }

  if (inputs.weather === 'Rainy' || inputs.weather === 'Heavy Rain') {
    recommendations.push('Ensure drainage clearance on road surface');
  }

  if (inputs.largeVehicles > 40 && demand >= 0.55) {
    recommendations.push('Consider temporary restriction of heavy vehicles');
  }

  return recommendations;
};

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/nammatraffic';
  console.log(`🔌 Connecting to MongoDB: ${uri}`);
  
  try {
    await mongoose.connect(uri);
    console.log('✅ Connected.');

    // 1. Clear existing data
    console.log('🧹 Clearing collections...');
    await Promise.all([
      User.deleteMany({}),
      Prediction.deleteMany({}),
      SimulationResult.deleteMany({}),
      Analytics.deleteMany({}),
    ]);
    console.log('✨ Cleared existing collections.');

    // 2. Create Users
    console.log('👤 Creating seed users...');
    const demoUser = new User({
      name: 'Bengaluru Traffic Analyst',
      email: 'analyst@nammatraffic.in',
      password: 'password123', // will be hashed in pre-save hook
      role: 'analyst',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256&h=256',
    });

    const adminUser = new User({
      name: 'System Admin',
      email: 'admin@nammatraffic.in',
      password: 'adminpassword',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=256&h=256',
    });

    await Promise.all([demoUser.save(), adminUser.save()]);
    console.log(`👤 Users created:\n   - Analyst: ${demoUser.email} (pwd: password123)\n   - Admin: ${adminUser.email} (pwd: adminpassword)`);

    // 3. Create Predictions
    console.log('📈 Seeding prediction history (last 15 days)...');
    const predictionsToInsert = [];
    const totalPredictionsCount = 60;
    
    for (let i = 0; i < totalPredictionsCount; i++) {
      // Days offset: spread predictions over the last 15 days
      const daysAgo = Math.floor(i / 4);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);
      // Randomise hour
      const hour = Math.floor(Math.random() * 24);
      const dayName = daysOfWeek[createdAt.getDay()];

      const geohash = geohashes[Math.floor(Math.random() * geohashes.length)];
      const roadType = roadTypes[Math.floor(Math.random() * roadTypes.length)];
      const weather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
      const numberOfLanes = Math.floor(Math.random() * 4) + 1; // 1 to 4 lanes
      const largeVehicles = Math.floor(Math.random() * 60); // 0 to 60%
      const landmarks = Math.floor(Math.random() * 5); // 0 to 5 nearby
      const temperature = Math.floor(Math.random() * 15) + 20; // 20 to 35°C
      
      // Calculate a realistic simulated demand
      let baseDemand = 0.3;
      // Peak hours demand bump
      if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) {
        baseDemand += 0.35;
      }
      // Weather impact
      if (weather === 'Rainy' || weather === 'Heavy Rain') {
        baseDemand += 0.2;
      }
      // RoadType impact
      if (roadType === 'Highway' || roadType === 'Junction') {
        baseDemand += 0.1;
      }
      // Noise
      baseDemand += (Math.random() * 0.15 - 0.075);
      const demand = Math.min(1.0, Math.max(0.05, baseDemand));
      
      const risk = getRiskInfo(demand);
      const inputs = { timestamp: hour, weather, roadType, largeVehicles, landmarks, temperature };
      const shap = generateShapValues(inputs, demand);
      const recommendations = generateRecommendations(inputs, demand);

      predictionsToInsert.push({
        userId: demoUser._id,
        geohash,
        day: dayName,
        timestamp: hour,
        roadType,
        numberOfLanes,
        largeVehicles,
        landmarks,
        temperature,
        weather,
        predictedDemand: demand,
        riskLevel: risk.level,
        shapValues: shap,
        recommendations,
        modelUsed: i % 2 === 0 ? 'LightGBM' : 'XGBoost',
        confidence: parseFloat((0.85 + Math.random() * 0.12).toFixed(2)),
        createdAt,
      });
    }

    const insertedPredictions = await Prediction.insertMany(predictionsToInsert);
    console.log(`📈 Inserted ${insertedPredictions.length} prediction records.`);

    // 4. Create Simulation Results
    console.log('🤖 Seeding simulation scenarios...');
    const simulations = [
      {
        userId: demoUser._id,
        title: 'Koramangala Heavy Rain Simulation',
        baselineInputs: {
          geohash: 'qp02z1', day: 'Friday', timestamp: 18, roadType: 'Junction',
          numberOfLanes: 3, largeVehicles: 20, landmarks: 3, temperature: 28, weather: 'Clear'
        },
        modifiedInputs: {
          geohash: 'qp02z1', day: 'Friday', timestamp: 18, roadType: 'Junction',
          numberOfLanes: 3, largeVehicles: 20, landmarks: 3, temperature: 22, weather: 'Heavy Rain'
        },
        baselineDemand: 0.65,
        simulatedDemand: 0.88,
        deltaPercent: 35.38,
        deltaAbsolute: 0.23,
        insightText: 'Upgrading the weather to Heavy Rain increases predicted demand by 35.38% (0.23 absolute increase) at Koramangala. The risk jumps from High to Critical.',
        riskBaseline: 'High',
        riskSimulated: 'Critical',
        createdAt: new Date(Date.now() - 3600000 * 24),
      },
      {
        userId: demoUser._id,
        title: 'Whitefield Lane Expansion Scenario',
        baselineInputs: {
          geohash: 'qp08gt', day: 'Monday', timestamp: 9, roadType: 'Highway',
          numberOfLanes: 2, largeVehicles: 40, landmarks: 2, temperature: 26, weather: 'Cloudy'
        },
        modifiedInputs: {
          geohash: 'qp08gt', day: 'Monday', timestamp: 9, roadType: 'Highway',
          numberOfLanes: 4, largeVehicles: 40, landmarks: 2, temperature: 26, weather: 'Cloudy'
        },
        baselineDemand: 0.76,
        simulatedDemand: 0.52,
        deltaPercent: -31.58,
        deltaAbsolute: -0.24,
        insightText: 'Increasing lanes from 2 to 4 decreases predicted traffic demand by 31.58% at Whitefield. The risk level drops from Critical to Medium.',
        riskBaseline: 'Critical',
        riskSimulated: 'Medium',
        createdAt: new Date(Date.now() - 3600000 * 48),
      }
    ];

    await SimulationResult.insertMany(simulations);
    console.log('🤖 Seeding simulation scenarios complete.');

    // 5. Generate daily Analytics summaries
    console.log('📊 Seeding daily analytics history...');
    const analyticsToInsert = [];
    
    // Generate analytics for the last 10 days
    for (let dayOffset = 0; dayOffset < 10; dayOffset++) {
      const date = new Date();
      date.setDate(date.getDate() - dayOffset);
      date.setUTCHours(0, 0, 0, 0);

      // Get predictions for this day to compute actual averages, or generate synthetic aggregates
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);

      const dayPredictions = insertedPredictions.filter(p => p.createdAt >= start && p.createdAt < end);
      
      let avgDemand = 0.45;
      let peakDemand = 0.75;
      let lowCount = 2, mediumCount = 3, highCount = 2, criticalCount = 1;
      
      if (dayPredictions.length > 0) {
        const sum = dayPredictions.reduce((acc, p) => acc + p.predictedDemand, 0);
        avgDemand = sum / dayPredictions.length;
        peakDemand = Math.max(...dayPredictions.map(p => p.predictedDemand));
        lowCount = dayPredictions.filter(p => p.riskLevel === 'Low').length;
        mediumCount = dayPredictions.filter(p => p.riskLevel === 'Medium').length;
        highCount = dayPredictions.filter(p => p.riskLevel === 'High').length;
        criticalCount = dayPredictions.filter(p => p.riskLevel === 'Critical').length;
      } else {
        // Synthesise realistic numbers
        avgDemand += (Math.random() * 0.15 - 0.075);
        peakDemand = avgDemand + 0.3;
      }

      analyticsToInsert.push({
        date,
        avgDemand: parseFloat(avgDemand.toFixed(2)),
        peakDemand: parseFloat(peakDemand.toFixed(2)),
        topZones: [
          { geohash: 'qp02z1', demand: parseFloat((avgDemand + 0.2).toFixed(2)), riskLevel: 'High' },
          { geohash: 'qp08gt', demand: parseFloat((avgDemand + 0.35).toFixed(2)), riskLevel: 'Critical' },
          { geohash: 'qp09ms', demand: parseFloat((avgDemand + 0.1).toFixed(2)), riskLevel: 'Medium' }
        ],
        weatherBreakdown: {
          Clear: 15 + Math.floor(Math.random() * 10),
          Cloudy: 8 + Math.floor(Math.random() * 5),
          Rainy: 4 + Math.floor(Math.random() * 6),
          'Heavy Rain': 1 + Math.floor(Math.random() * 3),
          Fog: 2 + Math.floor(Math.random() * 4),
        },
        roadTypeBreakdown: {
          Residential: 5 + Math.floor(Math.random() * 5),
          'Main Road': 12 + Math.floor(Math.random() * 8),
          Highway: 8 + Math.floor(Math.random() * 6),
          Junction: 15 + Math.floor(Math.random() * 5),
          'Market Area': 10 + Math.floor(Math.random() * 6),
        },
        riskDistribution: {
          Low: lowCount,
          Medium: mediumCount,
          High: highCount,
          Critical: criticalCount,
        }
      });
    }

    await Analytics.insertMany(analyticsToInsert);
    console.log('📊 Seeding daily analytics history complete.');

    console.log('\n🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('────────────────────────────────────────────────');
    console.log('Test login email    : analyst@nammatraffic.in');
    console.log('Test login password : password123');
    console.log('────────────────────────────────────────────────\n');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB.');
    process.exit(0);
  }
}

seed();
