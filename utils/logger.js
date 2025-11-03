// Logger utility for the Otrujjah application

const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    // Only create log directory in non-serverless environments
    this.isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME;
    if (!this.isServerless) {
      this.ensureLogDirectory();
    }
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  log(level, message, metadata = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      metadata,
      pid: process.pid
    };

    const logMessage = JSON.stringify(logEntry);

    // Log to console (always)
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`);

    // Log to file (only in non-serverless environments)
    if (!this.isServerless) {
      const logFile = path.join(this.logDir, `${new Date().toISOString().split('T')[0]}.log`);
      fs.appendFileSync(logFile, logMessage + '\n');
    }
  }
  
  info(message, metadata) {
    this.log('info', message, metadata);
  }
  
  warn(message, metadata) {
    this.log('warn', message, metadata);
  }
  
  error(message, metadata) {
    this.log('error', message, metadata);
  }
  
  debug(message, metadata) {
    this.log('debug', message, metadata);
  }
  
  security(message, metadata) {
    this.log('security', message, metadata);
  }
}

module.exports = new Logger();