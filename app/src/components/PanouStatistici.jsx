import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    let activ = true

    async function incarca() {
      setEroare(null)
      try {
        const date = await getStatistici(prag, tara.trim())
        if (activ) {
          setStatistici(date)
        }
      } catch (err) {
        if (activ) {
          setEroare(err.message)
          setStatistici(null)
        }
      }
    }

    incarca()
    return () => {
      activ = false
    }
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <label>
          Cel puțin{' '}
          <input
            type="number"
            min="1"
            value={prag}
            onChange={(e) => setPrag(e.target.value)}
          />{' '}
          zile
        </label>
        <label>
          Țara{' '}
          <input
            type="text"
            placeholder="toate"
            value={tara}
            onChange={(e) => setTara(e.target.value)}
          />
        </label>
      </div>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!eroare && statistici && statistici.destinatii === 0 && (
        <p className="gol">Nicio destinație nu corespunde filtrului.</p>
      )}

      {!eroare && statistici && statistici.destinatii > 0 && (
        <ul>
          <li>Destinații: {statistici.destinatii}</li>
          <li>Total zile: {statistici.zile}</li>
          <li>Media: {statistici.medie} zile</li>
        </ul>
      )}
    </section>
  )
}