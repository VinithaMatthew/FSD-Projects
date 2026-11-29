const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // some networks block SRV lookups; use public DNS
const mongoose = require('mongoose');

module.exports = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
};