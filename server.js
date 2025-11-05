import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();
const PORT = process.env.PORT || 4000;
// 지금은 로컬용, 나중에 클라우드에 올릴 때 MONGO_URI 환경변수로 교체함
const MONGO_URI = "mongodb+srv://dldydtn9755_db_user:dldydtn0446%21@cluster0.h9g0vwy.mongodb.net/?appName=Cluster0";


app.use(cors());
app.use(express.json());

// ✅ MongoDB 연결 (지금은 로컬이라 에러 나도 괜찮음)
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err.message));

// ✅ 센서 데이터 구조
const sensorSchema = new mongoose.Schema({
  temp: Number,
  ph: Number,
  ec: Number,
  waterLevel: Number,
  createdAt: { type: Date, default: Date.now },
});
const Sensor = mongoose.model('Sensor', sensorSchema);

// ✅ 제어 상태 저장용 (임시)
let controlState = {
  airPump: false,
  feeder: false,
};

// ✅ 테스트용 루트
app.get('/', (req, res) => {
  res.json({ message: 'aquafarm server ok' });
});

// ✅ 센서값 저장
app.post('/sensor', async (req, res) => {
  const saved = await Sensor.create(req.body);
  res.status(201).json(saved);
});

// ✅ 센서값 여러 개 보기
app.get('/sensor', async (req, res) => {
  const list = await Sensor.find().sort({ createdAt: -1 }).limit(50);
  res.json(list);
});

// ✅ 최신 1개
app.get('/sensor/latest', async (req, res) => {
  const latest = await Sensor.findOne().sort({ createdAt: -1 });
  res.json(latest);
});

// ✅ 제어값 가져가기 (ESP32)
app.get('/control', (req, res) => {
  res.json(controlState);
});

// ✅ 제어값 바꾸기 (웹에서 조작)
app.post('/control', (req, res) => {
  controlState = { ...controlState, ...req.body };
  res.json(controlState);
});

// ✅ 서버 실행
app.listen(PORT, () => {
  console.log(`🚀 server on ${PORT}`);
});
