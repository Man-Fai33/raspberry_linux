const express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
var cors = require('cors')
//setting
var morgan = require('morgan');
require('dotenv').config({ path: path.join(__dirname, '.env') });




//data <model></model>


var UserRouter = require('./routers/users')
var ImagesRouter = require('./routers/images')
var BlogRouter = require('./routers/blog')
var ShopRouter = require('./routers/shop')
var CvRouter = require('./routers/cv')
const app = express();
const port = 3020;



function redactMongoUri(value) {
  return String(value == null ? '' : value).replace(/\/\/([^/@\s:]*)(:[^@/\s]*)?@/g, '//***:***@');
}

function mongoUri() {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }
  const user = process.env.MONGODB_USER;
  const pass = process.env.MONGODB_PASSWORD;
  const host = process.env.MONGODB_HOST || 'localhost';
  const portNumber = process.env.MONGODB_PORT || '27017';
  const db = process.env.MONGODB_DB || 'shopmanagement_react';
  if (user && pass) {
    return `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${portNumber}/${db}`;
  }
  return `mongodb://${host}:${portNumber}/${db}`;
}

if (!process.env.MONGODB_URI && !(process.env.MONGODB_USER && process.env.MONGODB_PASSWORD)) {
  console.warn('MongoDB credentials are not set. Set MONGODB_URI or MONGODB_USER and MONGODB_PASSWORD. Connecting without authentication.');
}

const dbURI = mongoUri();
mongoose.connect(dbURI)
  .then(() => {
    console.log('Connected to MongoDB');
    // 启动服务器
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch(err => console.error('MongoDB connection error:', redactMongoUri(err && err.message ? err.message : err)));



//allow other device access
app.use(cors())
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Methods', 'PUT , POST, PATCH, DELETE , GET');
    return res.status(200).json({});
  }
  next();
})

//body parser
// These must be placed under body parser!!!
app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true, parameterLimit: 50000 }));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));



app.use('/api/cv', CvRouter)
app.use('/api/user', UserRouter)
app.use('/api/images', ImagesRouter)
app.use('/api/blog', BlogRouter)
app.use('/api/shop', ShopRouter)
//error handle 
app.use((req, res, next) => {
  const error = new Error('Not Found');
  error.status = 404;
  const remoteAddress = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  console.log(remoteAddress)
  next(error);
});

//send back error object as json
app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500);
  res.json({
    error: {
      message: error.message
    }
  });
});


module.exports = app;