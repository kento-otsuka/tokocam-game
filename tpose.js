const deg = Math.PI / 180;

function turn(joint, x = 0, y = 0, z = 0) {
  joint.rotation.set(x * deg, y * deg, z * deg);
}

// mover attaches the racket to a wrist group under the forearm.
function wrist({ M, rk }) {
  return M?.hand ?? (rk.parent?.isGroup ? rk.parent : rk);
}

function arm([upper, lower], lift, spread, bend) {
  turn(upper, -lift, 0, spread);
  turn(lower, -bend);
}

// Cancel elbow flexion and shoulder spread, then tilt the local +Y shaft
// in the shoulder's pitch plane. Positive angles point towards -X.
function grip(hand, pair, lift, spread, bend, tilt) {
  arm(pair, lift, spread, bend);
  turn(hand, bend, 0, tilt - spread);
}

function leg([thigh, shin], foot, lean, stride, knee, spread) {
  turn(thigh, -lean - stride, 0, spread);
  turn(shin, knee);
  turn(foot, stride - knee, 0, -spread);
}

export function resetPose(m) {
  const { body, head, la, ra, ll, rl, lf, rf, face } = m.m ?? m;
  for (const joint of [body, head, ...la, ...ra, ...ll, ...rl, lf, rf, wrist(m)]) {
    turn(joint);
  }
  face.set({ blink: 0, mouth: 0, smile: 0, brow: 0, look: [0, 0] });
}

export function foePose(id, m) {
  const { body, head, la, ra, ll, rl, lf, rf, face } = m.m ?? m;
  const hand = wrist(m);
  switch (id) {
    case 'sora': // 逆を突かれてのけぞり、空いた手でバランスを取る。
      turn(body, -12, 14, 7);
      turn(head, 17, 14, -19);
      grip(hand, la, 14, -32, 101, 14);
      arm(ra, 38, 79, 26);
      leg(ll, lf, -12, 28, 37, -9);
      leg(rl, rf, -12, -10, 14, 6);
      face.set({ blink: 0, mouth: .94, smile: -.28, brow: 1, look: [.95, .25] });
      break;

    case 'momo': // ロブの行方を指すように片腕を空へ。
      turn(body, -8, 8, -4);
      turn(head, -21, 16, 11);
      grip(hand, la, 26, -31, 40, 67);
      arm(ra, 145, 29, 26);
      leg(ll, lf, -8, 3, 6, -6);
      leg(rl, rf, -8, 18, 30, 8);
      face.set({ blink: .17, mouth: .57, smile: 1, brow: .67, look: [.41, 1] });
      break;

    case 'iwa': // 肘を張り、胸の前にラケットを横一文字に構える。
      turn(body, 11);
      turn(head, 1);
      grip(hand, la, 36, -38, 52, -90);
      arm(ra, 36, 38, 52);
      leg(ll, lf, 11, 19, 38, -19);
      leg(rl, rf, 11, 19, 38, 19);
      face.set({ blink: .36, mouth: 0, smile: -.72, brow: -.98, look: [0, .42] });
      break;

    case 'ren': // 左のボレーに飛び込み、右腕は後ろへ振り切る。
      turn(body, 23, -22, -5);
      turn(head, -28, 27, 9);
      grip(hand, ra, 99, 24, 14, -104);
      arm(la, -55, -48, 19);
      leg(ll, lf, 23, 33, 49, -11);
      leg(rl, rf, 23, -21, 13, 8);
      face.set({ blink: .09, mouth: .83, smile: 1, brow: -.87, look: [-.32, .15] });
      break;

    case 'sen': // 気楽に片手を上げつつ、横目でコースを読む。
      turn(body, -3, 23, -5);
      turn(head, 9, -35, 17);
      grip(hand, la, 7, -17, 54, 51);
      arm(ra, 36, 56, 92);
      leg(ll, lf, -3, 14, 27, -8);
      leg(rl, rf, -3, 2, 4, 4);
      face.set({ blink: .54, mouth: .12, smile: .93, brow: .24, look: [.77, -.1] });
      break;

    default:
      resetPose(m);
  }
}
