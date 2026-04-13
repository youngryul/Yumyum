import { useCallback, useEffect, useRef, useState } from 'react'
import { detectBarcodeFromVideo, isBarcodeScanSupported } from '../../lib/barcode'

type BarcodeScanModalProps = {
  open: boolean
  onClose: () => void
  onDetected: (value: string) => void
}

/**
 * 카메라로 바코드를 읽는 모달(Chrome 등 BarcodeDetector 지원 브라우저).
 */
export function BarcodeScanModal({
  open,
  onClose,
  onDetected,
}: BarcodeScanModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number>(0)
  const [cameraError, setCameraError] = useState<string | null>(null)

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const unsupported = open && !isBarcodeScanSupported()

  useEffect(() => {
    if (!open || unsupported) {
      stop()
      return
    }

    let cancelled = false

    ;(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        const v = videoRef.current
        if (v) {
          v.srcObject = stream
          await v.play()
        }

        const loop = async () => {
          const video = videoRef.current
          if (!video || video.readyState < 2) {
            rafRef.current = requestAnimationFrame(loop)
            return
          }
          const code = await detectBarcodeFromVideo(video)
          if (code) {
            onDetected(code)
            onClose()
            return
          }
          rafRef.current = requestAnimationFrame(loop)
        }
        rafRef.current = requestAnimationFrame(loop)
      } catch {
        setCameraError(
          '카메라를 켤 수 없어요. 권한을 허용했는지 확인해 주세요.',
        )
      }
    })()

    return () => {
      cancelled = true
      stop()
    }
  }, [open, unsupported, onClose, onDetected, stop])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="barcode-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-[var(--radius-card)] bg-surface-elevated shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between border-b border-stroke px-4 py-3">
          <h2 id="barcode-title" className="font-display text-lg text-text">
            바코드 스캔
          </h2>
          <button
            type="button"
            className="rounded-xl px-3 py-1 text-sm text-text-muted hover:bg-peach-soft hover:text-text"
            onClick={onClose}
          >
            닫기
          </button>
        </div>
        <div className="p-4">
          {unsupported ? (
            <p className="text-sm text-peach">
              이 브라우저는 카메라 바코드 스캔을 지원하지 않아요. 숫자를 직접
              입력해 주세요.
            </p>
          ) : cameraError ? (
            <p className="text-sm text-peach">{cameraError}</p>
          ) : (
            <video
              ref={videoRef}
              className="aspect-video w-full rounded-2xl bg-black object-cover"
              muted
              playsInline
            />
          )}
          <p className="mt-2 text-center text-xs text-text-muted">
            제품에 바코드를 맞추면 자동으로 닫혀요
          </p>
        </div>
      </div>
    </div>
  )
}
