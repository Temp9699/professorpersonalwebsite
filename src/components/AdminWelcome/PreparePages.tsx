'use client'
import { useState } from 'react'

export default function PreparePages({ th }: { th: boolean }) {
  const [state, setState] = useState('ready')
  return (
    <p>
      <button
        type="button"
        disabled={state === 'busy'}
        onClick={async () => {
          setState('busy')
          try {
            const response = await fetch('/api/prepare-pages', {
              method: 'POST',
              headers: { 'x-prepare-pages': 'yes' },
            })
            if (response.ok) {
              location.reload()
              return
            }
          } catch {}
          setState('failed')
        }}
      >
        {th ? 'เตรียมหน้าเว็บจากข้อมูลเดิม' : 'Prepare page editors from existing content'}
      </button>
      {state === 'failed' && (
        <span role="alert">
          {th ? 'โอนข้อมูลไม่สำเร็จ' : 'Page transfer failed. Check the server log.'}
        </span>
      )}
    </p>
  )
}
