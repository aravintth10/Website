// Generated from clips.json (V09). Times in seconds, speeds for in-place loops.
// pose: 'stand' clips blend with each other; 'rest' clips blend with each other;
// Stop goes stand -> rest, Rise goes rest -> stand.
export const SEXTON_CLIPS = {
  Idle: { loop: true, seconds: 4.0, pose: 'stand' },
  IdleTwitch: { loop: true, seconds: 4.0, pose: 'stand' },
  Walk: { loop: true, seconds: 0.667, pose: 'stand', speed: 0.06 },
  Crawl: { loop: true, seconds: 1.2, pose: 'stand', speed: 0.0417 },
  TurnLeft: { loop: true, seconds: 0.8, pose: 'stand', turnDegPerSec: 37.5 },
  TurnRight: { loop: true, seconds: 0.8, pose: 'stand', turnDegPerSec: -37.5 },
  Look: { loop: false, seconds: 5.0, pose: 'stand' },
  React: { loop: false, seconds: 2.333, pose: 'stand' },
  Reach: { loop: false, seconds: 4.333, pose: 'stand' },
  Grip: { loop: false, seconds: 3.667, pose: 'stand' },
  Stop: { loop: false, seconds: 1.667, pose: 'stand->rest' },
  Rise: { loop: false, seconds: 1.667, pose: 'rest->stand' },
  Rest: { loop: true, seconds: 5.0, pose: 'rest' },
  CurlExtend: { loop: true, seconds: 4.0, pose: 'rest' },
};
