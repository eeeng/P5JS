let video;
let handpose;
let predictions = [];
let sharinganImg;

let eyeCovered = false;
let effectOn = false;
let effectAlpha = 0;

function preload() {
  // image2 폴더 안에 sharingan.png 파일이 있어야 함
  sharinganImg = loadImage("C:\Users\julie\OneDrive\P5JS\P5JS\ml5.01\—Pngtree—infinity sharingan eyes_6959658.png");
}

function setup() {
  createCanvas(640, 480);

  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();

  handpose = ml5.handpose(video, modelReady);
  handpose.on("predict", results => {
    predictions = results;
  });
}

function modelReady() {
  console.log("Handpose model loaded!");
}

function draw() {
  background(0);

  // 거울처럼 좌우 반전된 웹캠
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  pop();

  let eyeY = height * 0.42;
  let leftEyeX = width * 0.35;
  let rightEyeX = width * 0.65;

  let handNearEyes = false;
  let handOpen = false;

  if (predictions.length > 0) {
    let hand = predictions[0];
    let landmarks = hand.landmarks;

    drawHandPoints(landmarks);

    handNearEyes = isHandNearEyes(landmarks, leftEyeX, rightEyeX, eyeY);
    handOpen = isHandOpen(landmarks);
  }

  // 상태 처리
  if (handNearEyes) {
    eyeCovered = true;
    effectOn = false;
  } else {
    if (eyeCovered && handOpen) {
      effectOn = true;
      eyeCovered = false;
    }
  }

  // 투명도 부드럽게
  if (effectOn) {
    effectAlpha = lerp(effectAlpha, 255, 0.12);
  } else {
    effectAlpha = lerp(effectAlpha, 0, 0.12);
  }

  // 사륜안 이미지 그리기
  if (effectAlpha > 5) {
    drawSharingan(leftEyeX, eyeY, 95, effectAlpha);
    drawSharingan(rightEyeX, eyeY, 95, effectAlpha);
  }

  drawStatus(handNearEyes, handOpen);
}

function drawSharingan(x, y, size, alphaValue) {
  push();
  imageMode(CENTER);
  tint(255, alphaValue);
  image(sharinganImg, x, y, size, size);
  noTint();
  pop();
}

function isHandNearEyes(landmarks, leftEyeX, rightEyeX, eyeY) {
  let nearCount = 0;

  for (let i = 0; i < landmarks.length; i++) {
    let x = width - landmarks[i][0]; // 좌우 반전 보정
    let y = landmarks[i][1];

    let d1 = dist(x, y, leftEyeX, eyeY);
    let d2 = dist(x, y, rightEyeX, eyeY);

    if (d1 < 80 || d2 < 80) {
      nearCount++;
    }
  }

  return nearCount >= 4;
}

function isHandOpen(landmarks) {
  let wrist = landmarks[0];

  let thumbTip = landmarks[4];
  let indexTip = landmarks[8];
  let middleTip = landmarks[12];
  let ringTip = landmarks[16];
  let pinkyTip = landmarks[20];

  let d1 = dist(wrist[0], wrist[1], thumbTip[0], thumbTip[1]);
  let d2 = dist(wrist[0], wrist[1], indexTip[0], indexTip[1]);
  let d3 = dist(wrist[0], wrist[1], middleTip[0], middleTip[1]);
  let d4 = dist(wrist[0], wrist[1], ringTip[0], ringTip[1]);
  let d5 = dist(wrist[0], wrist[1], pinkyTip[0], pinkyTip[1]);

  let avg = (d1 + d2 + d3 + d4 + d5) / 5;

  let palmSize = dist(landmarks[5][0], landmarks[5][1], landmarks[17][0], landmarks[17][1]);

  return avg > palmSize * 2.2;
}

function drawHandPoints(landmarks) {
  push();
  fill(0, 255, 0);
  noStroke();

  for (let i = 0; i < landmarks.length; i++) {
    let x = width - landmarks[i][0]; // 좌우 반전
    let y = landmarks[i][1];
    circle(x, y, 8);
  }

  pop();
}

function drawStatus(cover, open) {
  push();
  fill(0, 160);
  noStroke();
  rect(10, 10, 220, 70, 10);

  fill(255);
  textSize(16);
  text("눈 가림: " + (cover ? "YES" : "NO"), 20, 35);
  text("손 펼침: " + (open ? "YES" : "NO"), 20, 58);
  pop();
}