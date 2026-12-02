interface Rgb {
  r: number;
  g: number;
  b: number;
}

export default class ColorService {
  nextColorIndex: number = 0;

  hsv2rgb(H: number, S: number, V: number) {
    const C = V * S;
    const Hp = H / 60;
    const X = C * (1 - Math.abs((Hp % 2) - 1));

    let R = 0;
    let G = 0;
    let B = 0;
    if (0 <= Hp && Hp < 1) {
      [R, G, B] = [C, X, 0];
    }
    if (1 <= Hp && Hp < 2) {
      [R, G, B] = [X, C, 0];
    }
    if (2 <= Hp && Hp < 3) {
      [R, G, B] = [0, C, X];
    }
    if (3 <= Hp && Hp < 4) {
      [R, G, B] = [0, X, C];
    }
    if (4 <= Hp && Hp < 5) {
      [R, G, B] = [X, 0, C];
    }
    if (5 <= Hp && Hp < 6) {
      [R, G, B] = [C, 0, X];
    }

    const m = V - C;
    [R, G, B] = [R + m, G + m, B + m];

    R = Math.floor(R * 255);
    G = Math.floor(G * 255);
    B = Math.floor(B * 255);

    return {
      r: R,
      g: G,
      b: B,
    };
  }

  nextColor() {
    const h = ((this.nextColorIndex * 40) % 360) + (this.nextColorIndex / 9) * 10;
    const s = 0.8;
    const v = 0.8;
    this.nextColorIndex = this.nextColorIndex + 1;
    return this.toRgbText(this.hsv2rgb(h, s, v));
  }

  toHex(val: number) {
    return ("00" + val.toString(16)).slice(-2);
  }

  toRgbText(rgb: Rgb) {
    return `#${this.toHex(rgb.r)}${this.toHex(rgb.g)}${this.toHex(rgb.b)}`;
  }
}
