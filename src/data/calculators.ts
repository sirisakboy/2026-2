export enum ChainSlackState {
  TOO_TIGHT = 'TOO_TIGHT',
  OPTIMAL = 'OPTIMAL',
  TOO_LOOSE = 'TOO_LOOSE'
}

export interface ChainSlackResult {
  state: ChainSlackState;
  diffMm: number;
  turnsRecommendation: number;
  statusSummaryThai: string;
  detailAdviceThai: string;
}

export interface SprocketRatioResult {
  ratio: number;
  characterThai: string;
  torqueDescriptionThai: string;
}

export interface CompressionResult {
  totalDisplacementCc: number;
  singleCylinderDisplacementCc: number;
  clearanceVolumeCc: number;
  compressionRatio: number;
  fuelOctaneThai: string;
  sparkPlugHeatRangeThai: string;
  engineSafetyLevelThai: string;
}

export interface OversizeComparisonRow {
  name: string;
  boreMm: number;
  displacementCc: number;
  compressionRatio: number;
}

export interface JettingCorrectionResult {
  relativeAirDensityPercent: number;
  recommendedJetSize: number;
  afrStateThai: string;
  tuningTipsThai: string;
  airScrewTurnsThai: string;
}

export class MotorcycleCalculators {
  /**
   * Chain Slack evaluation
   */
  public static evaluateChainSlack(measuredMm: number, minMm: number, maxMm: number): ChainSlackResult {
    if (measuredMm < minMm) {
      const diff = minMm - measuredMm;
      return {
        state: ChainSlackState.TOO_TIGHT,
        diffMm: diff,
        turnsRecommendation: Math.round((diff / 1.25) * 10) / 10,
        statusSummaryThai: `โซ่ตึงเกินไป ${diff} มม. (อันตรายต่อลูกปืนสเตอร์)`,
        detailAdviceThai: `ควรคลายน็อตหางปลาปรับโซ่ออกประมาณ ${Math.round((diff / 1.25) * 10) / 10} รอบ โซ่ที่ตึงเกินไปจะดึงรั้งเพลาขับและแกนสเตอร์หน้า ทำให้ลูกปืนแตกและเครื่องยนต์สูญเสียกำลัง`
      };
    } else if (measuredMm > maxMm) {
      const diff = measuredMm - maxMm;
      return {
        state: ChainSlackState.TOO_LOOSE,
        diffMm: diff,
        turnsRecommendation: Math.round((diff / 1.25) * 10) / 10,
        statusSummaryThai: `โซ่หย่อนเกินไป ${diff} มม. (เสี่ยงโซ่ตก/ฟาดสวิงอาร์ม)`,
        detailAdviceThai: `ควรขันน็อตหางปลาปรับโซ่เข้าข้างละประมาณ ${Math.round((diff / 1.25) * 10) / 10} รอบ อย่าลืมสังเกตขีดมาร์คซ้าย-ขวาให้ตรงกัน เพื่อป้องกันล้อเบี้ยว`
      };
    } else {
      return {
        state: ChainSlackState.OPTIMAL,
        diffMm: 0,
        turnsRecommendation: 0,
        statusSummaryThai: `ระยะหย่อนโซ่อยู่ในเกณฑ์มาตรฐาน (${measuredMm} มม.)`,
        detailAdviceThai: `ระยะหย่อนกำลังดี เหมาะสมทั้งการขับขี่คนเดียวและการซ้อนท้าย โซ่จะไม่ตึงจนกินสเตอร์และไม่หย่อนจนฟาดบังโซ่ ตรวจเช็คการหล่อลื่นสม่ำเสมอ`
      };
    }
  }

  /**
   * Sprocket ratio
   */
  public static calculateSprocketRatio(frontTeeth: number, rearTeeth: number): SprocketRatioResult {
    const f = Math.max(1, frontTeeth);
    const r = Math.max(1, rearTeeth);
    const ratio = r / f;

    let characterThai = 'มาตรฐาน (Balanced Stock)';
    let torqueDescriptionThai = 'อัตราเร่งต้นและความเร็วปลายอยู่ในระดับสมดุล เหมาะสำหรับการใช้งานทั่วไป';

    if (ratio > 2.8) {
      characterThai = 'เน้นอัตราเร่งต้น & ทางชัน (Torque Bias)';
      torqueDescriptionThai = 'ออกตัวไว ปีนเนินดีมาก ขี่ในเมืองสนุก แต่รอบเครื่องจะสูงในความเร็วปลายและกินน้ำมันเพิ่มขึ้น';
    } else if (ratio < 2.3) {
      characterThai = 'เน้นความเร็วปลาย & ไหลยาว (Top Speed Bias)';
      torqueDescriptionThai = 'ปลายไหล รอบเครื่องต่ำ ประหยัดน้ำมันเดินทางไกล แต่ออกตัวหรือขึ้นสะพานอาจมีอาการรอรอบหรือหนืด';
    }

    return {
      ratio,
      characterThai,
      torqueDescriptionThai
    };
  }

  /**
   * Compression and displacement
   */
  public static calculateCompression(
    boreMm: number,
    strokeMm: number,
    chamberCc: number,
    deckClearanceMm: number,
    gasketThicknessMm: number,
    cylinders: number = 1
  ): CompressionResult {
    const radiusCm = (boreMm / 10) / 2;
    const strokeCm = strokeMm / 10;
    const singleDisplacement = Math.PI * Math.pow(radiusCm, 2) * strokeCm;
    const totalDisplacement = singleDisplacement * cylinders;

    const deckVol = Math.PI * Math.pow(radiusCm, 2) * (deckClearanceMm / 10);
    const gasketVol = Math.PI * Math.pow(radiusCm, 2) * (gasketThicknessMm / 10);
    const totalClearance = chamberCc + deckVol + gasketVol;

    const cr = (singleDisplacement + totalClearance) / totalClearance;

    let fuelOctaneThai = 'แก๊สโซฮอล์ 91 หรือ 95 ทั่วไป';
    let sparkPlugHeatRangeThai = 'เบอร์ 6 (เช่น NGK CPR6EA-9)';
    let engineSafetyLevelThai = 'ปลอดภัยสูง สเปกเดิมโรงงาน ใช้งานทนทาน';

    if (cr > 12.0) {
      fuelOctaneThai = 'เบนซิน 95 เพียว หรือ E20 / E85 (ปรับจูนไฟ)';
      sparkPlugHeatRangeThai = 'เบอร์ 8 หรือ 9 (หัวเทียนเย็น NGK CR8E / CR9E)';
      engineSafetyLevelThai = 'กำลังอัดสูงมาก เสี่ยงต่อการน็อก (Detonation) ต้องควบคุมอุณหภูมิและองศาไฟจุดระเบิด';
    } else if (cr > 10.5) {
      fuelOctaneThai = 'แก๊สโซฮอล์ 95 หรือ เบนซิน 95';
      sparkPlugHeatRangeThai = 'เบอร์ 7 (NGK CPR7EA-9)';
      engineSafetyLevelThai = 'กำลังอัดระดับรถสปอร์ต อัตราเร่งดี ทนทานหากใช้น้ำมันค่าออกเทนที่ถูกต้อง';
    }

    return {
      totalDisplacementCc: totalDisplacement,
      singleCylinderDisplacementCc: singleDisplacement,
      clearanceVolumeCc: totalClearance,
      compressionRatio: cr,
      fuelOctaneThai,
      sparkPlugHeatRangeThai,
      engineSafetyLevelThai
    };
  }

  /**
   * Oversize pistons comparison
   */
  public static calculateOversizeComparisons(
    baseBoreMm: number,
    strokeMm: number,
    chamberCc: number,
    deckClearanceMm: number,
    gasketThicknessMm: number
  ): OversizeComparisonRow[] {
    const sizes = [
      { name: 'STD (เดิม)', diff: 0 },
      { name: 'OverSize 0.25', diff: 0.25 },
      { name: 'OverSize 0.50', diff: 0.50 },
      { name: 'OverSize 0.75', diff: 0.75 },
      { name: 'OverSize 1.00', diff: 1.00 },
      { name: 'ไซซ์แต่งพิเศษ +2.0', diff: 2.00 }
    ];

    return sizes.map(s => {
      const b = baseBoreMm + s.diff;
      const res = this.calculateCompression(b, strokeMm, chamberCc, deckClearanceMm, gasketThicknessMm, 1);
      return {
        name: s.name,
        boreMm: b,
        displacementCc: res.totalDisplacementCc,
        compressionRatio: res.compressionRatio
      };
    });
  }

  /**
   * Jetting correction
   */
  public static calculateJettingCorrection(baseJet: number, tempC: number, altitudeM: number): JettingCorrectionResult {
    // Relative air density calculation
    // Standard temp 20C, sea level 0m
    const tempKelvin = tempC + 273.15;
    const stdKelvin = 293.15;
    const pressureRatio = Math.exp(-altitudeM / 8400);
    const rad = (stdKelvin / tempKelvin) * pressureRatio * 100;

    // Recommended jet correction factor ~ sqrt(RAD)
    const factor = Math.sqrt(rad / 100);
    const recommended = baseJet * factor;

    let afrStateThai = 'ส่วนผสมสมดุล (Optimal Air Density)';
    let tuningTipsThai = 'ความหนาแน่นอากาศปกติ สภาพอากาศเหมาะกับการเผาไหม้สมบูรณ์';
    let airScrewTurnsThai = 'คลายสกรูอากาศ 1.5 รอบ (ค่ามาตรฐานศูนย์)';

    if (rad < 93) {
      afrStateThai = 'อากาศเบาบาง / สภาพอากาศร้อนชื้น (รถจะวิ่งหนา Rich)';
      tuningTipsThai = 'อุณหภูมิสูงหรือขับบนที่สูง อากาศบางทำให้น้ำมันหนาเกินไป รถอาจมีอาการวอดหรือสะดุดในรอบปลาย แนะนำลดเบอร์นมหนูลง 1-2 เบอร์';
      airScrewTurnsThai = 'คลายสกรูอากาศออกเพิ่ม 1/4 - 1/2 รอบ (เพื่อให้อากาศเข้าเพิ่ม)';
    } else if (rad > 105) {
      afrStateThai = 'อากาศหนาแน่นสูง / อากาศหนาวเย็น (รถจะวิ่งบาง Lean)';
      tuningTipsThai = 'อากาศเย็นมีความหนาแน่นออกซิเจนสูง รถอาจจ่ายน้ำมันบางเกินไป เสี่ยงลูกสูบติดหรือเครื่องร้อนจัด แนะนำเพิ่มเบอร์นมหนูขึ้น 1-2 เบอร์';
      airScrewTurnsThai = 'ขันสกรูอากาศเข้า 1/4 รอบ (เพื่อเพิ่มสัดส่วนน้ำมัน)';
    }

    return {
      relativeAirDensityPercent: rad,
      recommendedJetSize: recommended,
      afrStateThai,
      tuningTipsThai,
      airScrewTurnsThai
    };
  }

  // Converters
  public static psiToBar(psi: number): number {
    return psi * 0.0689476;
  }

  public static psiToKpa(psi: number): number {
    return psi * 6.89476;
  }

  public static nmToLbFt(nm: number): number {
    return nm * 0.737562;
  }

  public static nmToKgfM(nm: number): number {
    return nm * 0.101972;
  }

  public static ccToLiters(cc: number): number {
    return cc / 1000;
  }

  public static ccToFlOz(cc: number): number {
    return cc * 0.033814;
  }
}
