declare global {
  interface BarcodeDetectorConstructor {
    new (options?: { formats: string[] }): BarcodeDetector
  }
  interface BarcodeDetector {
    detect(image: ImageBitmapSource): Promise<{ rawValue: string }[]>
  }
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor
  }
}

/**
 * 브라우저가 바코드 스캔 API를 지원하는지 확인합니다.
 */
export function isBarcodeScanSupported(): boolean {
  return typeof window !== 'undefined' && Boolean(window.BarcodeDetector)
}

/**
 * 비디오 프레임에서 바코드를 읽습니다.
 */
export async function detectBarcodeFromVideo(
  video: HTMLVideoElement,
): Promise<string | null> {
  if (!window.BarcodeDetector) return null
  try {
    const detector = new window.BarcodeDetector({
      formats: [
        'ean_13',
        'ean_8',
        'upc_a',
        'upc_e',
        'code_128',
        'code_39',
        'qr_code',
      ],
    })
    const results = await detector.detect(video)
    return results[0]?.rawValue ?? null
  } catch {
    return null
  }
}
