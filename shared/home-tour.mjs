// Seconds, plan metres (+Z south), bearing measured from south towards
// east, elevation. Keep bearings unwrapped through turns. Repeated positions
// let the eye settle independently of the direction of travel.
const frames = [
  [0, 2.05, 6.30, 84, -7],
  [2, 3.68, 6.34, 126, -17],
  [3.5, 3.87, 6.12, 199, -28],
  [5, 3.88, 5.64, 210, -31],
  [6.7, 3.85, 4.20, 190, -12],
  [8.5, 3.59, 3.06, 209, -18],
  [10, 3.63, 3.03, 248, -26],
  [11.5, 3.63, 3.03, 254, -50],
  [14, 3.63, 3.03, 215, -28],
  [15.8, 3.63, 3.03, 211, -16],
  [18.5, 3.63, 3.03, 239, -47],
  [20.4, 3.56, 3.09, 214, -44],
  [22, 3.39, 3.11, 160, -31],
  [24, 3.44, 3.10, 207, -33],
  [25.6, 3.55, 3.71, 165, -9],
  [26.8, 4.22, 4.02, 111, -12],
  [28, 5.27, 4.02, 157, -14],
  [29.4, 5.43, 3.04, 186, -22],
  [31.7, 5.69, 2.75, 274, -15],
  [35, 5.69, 2.66, 258, -19],
  [37.6, 5.42, 2.88, 202, -32],
  [40.7, 5.42, 2.88, 153, -30],
  [42.9, 5.22, 2.01, 55, -34],
  [45.5, 5.22, 2.01, 53, -35],
  [47.5, 5.41, 3.7, 14, -18],
  [48.6, 5.78, 4.05, 47, -21],
  [50, 6.95, 4.12, 112, -12],
  [51.8, 7.8, 3.84, 205, -25],
  [54, 7.89, 2.97, 180, -3],
  [55, 7.89, 3.17, 176, -4],
  [57, 8.22, 4.01, 103, -14],
  [58.4, 8.92, 4.25, 150, -30],
  [60, 8.92, 4.25, 147, -36],
  [62, 8.92, 4.25, 111, -39],
  [65, 8.92, 4.25, 109, -40],
  [68, 8.92, 4.25, 142, -33],
  [69.4, 8.92, 4.25, 152, -22],
  [72, 8.05, 4.01, 263, -9],
  [73.7, 6.49, 4.11, 291, -14],
  [75.5, 6.32, 5.48, 331, -17],
  [77.5, 6.32, 7.32, 375, -9],
  [79.2, 7.38, 7.57, 447, -12],
  [81, 7.74, 7.23, 517, -23],
  [82.6, 7.89, 6.62, 509, -29],
  [84, 8.16, 6.57, 491, -26],
  [85.6, 8.53, 6.50, 451, -7],
  [89, 8.53, 6.50, 455, -2],
  [90.6, 8.30, 6.56, 453, -12],
  [91.8, 7.78, 6.69, 402, -12],
  [92.6, 7.72, 7.19, 368, -15],
  [93.7, 7.89, 8.17, 391, -14],
  [95.5, 9.02, 8.29, 423, -17],
  [97, 9.28, 9.22, 347, -13],
  [99, 9.39, 10.88, 294, -18],
  [100.5, 9.39, 10.95, 281, -21],
  [103, 9.26, 9.41, 191, -11],
  [104.6, 8.96, 8.22, 232, -12],
  [105.7, 7.93, 8.02, 248, -9],
  [106.4, 7.45, 7.56, 266, -7],
  [108, 6.04, 7.56, 294, -10],
  [110, 5.04, 7.78, 340, -15],
  [112, 4.02, 7.63, 319, -13],
  [114, 2.04, 7.81, 353, -12],
  [115.5, 1.21, 8.28, 405, -18],
  [118, 1.15, 9.72, 423, -21],
  [120, 1.25, 11.20, 372, -15],
  [121.5, 2.12, 11.40, 410, -18],
  [124, 4.24, 11.56, 424, -14],
  [125.6, 4.34, 12.19, 450, -14],
  [128, 4.40, 12.19, 549, -11],
  [130, 4.77, 11.36, 574, -11],
  [135, 4.92, 11.24, 564, -9],
];

export const stations = [
  [0, '玄关', '从换鞋凳旁走向餐岛'],
  [2, '餐厅', '转身看岛台对面的咖啡水吧'],
  [6, '健身房', '穿过水吧尽头的门，正对力量架'],
  [26, '中厨', '试排 · 从三联移门进入'],
  [49, '公卫', '从干区望向里面的淋浴间'],
  [56, '北次卧', '双人书桌与折叠沙发'],
  [73, '餐厅', '沿餐岛另一侧回到横厅'],
  [78, '主卧', '从更衣区转进主卫'],
  [80, '主卫', '试排 · 看双盆和并排站位'],
  [93, '主卧', '绕过隔断，看睡眠区的布局示意'],
  [107, '横厅', '从电视墙这头望向南阳台'],
  [112, '电竞区', '绕到沙发背后看双人桌'],
  [120, '南阳台', '沿跑步机外侧走到玻璃猫房'],
  [127, '横厅', '暮色里，先亮客厅，再亮餐岛和电竞区'],
];
const captions = [
  [9, '西侧取哑铃，弹力带挂在移动板上'],
  [11, '转正卧推凳，推入保护杆之间'],
  [16, '沿原路收凳，腾出中间的空地'],
  [19, '铺垫拉伸，跟练屏转向垫子'],
  [22.5, '卷好垫子，屏幕转回停靠位'],
  [31, '试排 · 打开对开冰箱取菜，再关好门'],
  [36, '试排 · 北槽冲洗，沥水后上板'],
  [42, '试排 · 从案板下锅，双灶开火'],
  [46, '关火，沿原门洞回到餐岛'],
  [59, '两把椅子依次移到过道'],
  [62, '展成客床，门边留出通道'],
  [65, '先收床，再把椅子移回书桌'],
  [69, '从书房原路退出'],
  [85, '试排 · 手持试温，再切到顶喷'],
  [90, '关水，退出主卫'],
  [102, '穿过更衣区回到客厅'],
];
export const duration = frames.at(-1)[0];

// Shape-preserving cubic Hermite interpolation. Stop at extrema, keep
// velocity continuous at intermediate keys and never overshoot a jamb.
function slope(i, j) {
  if (!i || i === frames.length - 1) return 0;
  const [a, b, c] = [frames[i - 1], frames[i], frames[i + 1]];
  const u = (b[j] - a[j]) / (b[0] - a[0]);
  const v = (c[j] - b[j]) / (c[0] - b[0]);
  return u * v > 0 ? 2 * u * v / (u + v) : 0;
}
export function tourFrame(time) {
  const t = Math.max(0, Math.min(time, duration));
  const i = Math.min(frames.length - 2, frames.findLastIndex(f => f[0] <= t));
  const a = frames[i], b = frames[i + 1], dt = b[0] - a[0], u = (t - a[0]) / dt;
  function curve(j) {
    return a[j] + (b[j] - a[j]) * u * u * (3 - 2 * u)
      + dt * u * (1 - u) * ((1 - u) * slope(i, j) - u * slope(i + 1, j));
  }
  function ramp(start, end) {
    const f = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return f * f * (3 - 2 * f);
  }
  const index = stations.findLastIndex(s => s[0] <= t);
  const [start, room, caption] = stations[index];
  const cue = captions.findLast(c => c[0] <= t && c[0] > start);
  return {
    x: curve(1), z: curve(2), yaw: curve(3) * Math.PI / 180, pitch: curve(4) * Math.PI / 180,
    index, room, caption: cue?.[1] ?? caption,
    pose: {
      gym: ramp(11, 14) - ramp(16, 19) - ramp(19, 21) + ramp(22.5, 24.5),
      fridge: ramp(31.9, 32.8) - ramp(34.4, 35.3),
      fetch: ramp(33, 34.4) - Number(t >= 49),
      pan: ramp(42, 43.6) - Number(t >= 49),
      tap: ramp(37.6, 38) - ramp(39.3, 39.7),
      prep: ramp(37.6, 40.8) - Number(t >= 49),
      hob: ramp(43, 43.5) - ramp(45, 45.5),
      pair: Number(t >= 81.6 && t < 83.7),
      hand: ramp(85.6, 86) - ramp(87, 87.3),
      rain: Number(t >= 87.4 && t < 89.8),
    },
    seats: ramp(58.5, 62.3) - ramp(65.9, 70),
    bed: ramp(62.3, 63.4) - ramp(65, 65.9),
    hour: 10.5 + 8.5 * ramp(124, 130),
    lamps: { gym: 0.65 * (1 - ramp(124, 128)), kitchen: 0.5 * (1 - ramp(124, 128)), ensuite: 0.55 * (1 - ramp(124, 128)),
      living: ramp(129, 130), dining: ramp(130.4, 131.4), desk: ramp(131.8, 132.8) },
  };
}

// Move one chair at a time. The west seat exits first and parks furthest
// from the door. Both clear the jamb before turning towards the hall wall.
export function tourSeat(i, seats) {
  const path = i ? [[9.40, 2.96], [9.40, 3.79], [8.04, 3.79], [7.1, 4.18], [7.1, 4.76]]
    : [[10.17, 2.86], [10.17, 3.79], [8.04, 3.79], [7.82, 4.20], [7.82, 4.76]];
  const t = Math.max(0, Math.min(1, seats * 2 + i - 1));
  const lengths = path.slice(1).map(([x, z], j) => Math.hypot(x - path[j][0], z - path[j][1]));
  let distance = lengths.reduce((sum, n) => sum + n) * t;
  let j = 0;
  while (j < lengths.length - 1 && distance > lengths[j]) distance -= lengths[j++];
  const [x, z] = path[j].map((v, k) => v + (path[j + 1][k] - v) * distance / lengths[j]);
  return { x, z, yaw: i ? -Math.PI * (1 + t) / 2 : Math.PI };
}
