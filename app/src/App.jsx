import { useState, useEffect } from 'react';
import { getDestinatii, patchVizitat, postDestinatie } from './api/destinatii.js';
import PanouStatistici from './components/PanouStatistici.jsx';
import Cautare from './components/Cautare.jsx';
import {
  getNevizitate,
  totalZile,
  stergeDestinatie
} from './utils/destinatii.js';
import ListaDestinatii from './components/ListaDestinatii.jsx';
import Rezumat from './components/Rezumat.jsx';
import FormularDestinatie from './components/FormularDestinatie.jsx';
import './App.css';

export default function App() {
  const [destinatii, setDestinatii] = useState([]);
  const [incarcare, setIncarcare] = useState(true);
  const [eroare, setEroare] = useState(null);
  const [seTrimite, setSeTrimite] = useState(false);
  const [cautare, setCautare] = useState('');

  useEffect(() => {
    async function incarca() {
      setIncarcare(true);
      try {
        const rezultat = await getDestinatii();
        setDestinatii(rezultat);
      } catch (error) {
        setEroare(error.message);
      } finally {
        setIncarcare(false);
      }
    }
    incarca();
  }, []);

  const total = destinatii.length;
  const nevizitate = getNevizitate(destinatii).length;
  const zile = totalZile(getNevizitate(destinatii));

  async function handleToggle(id) {
    const destinatieCurenta = destinatii.find((d) => d.id === id);
    if (!destinatieCurenta) return;

    try {
      const salvata = await patchVizitat(id, !destinatieCurenta.vizitat);
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)));
    } catch (err) {
      console.error("Nu am putut actualiza destinația pe server", err);
    }
  }

  async function handleAdd(nouaDestinatie) {
    setSeTrimite(true);
    try {
      const salvata = await postDestinatie(nouaDestinatie);
      setDestinatii((curent) => [...curent, salvata]);
    } catch (err) {
      console.error("Eroare la adăugare:", err);
    } finally {
      setSeTrimite(false);
    }
  }

  function handleDelete(id) {
    setDestinatii((curent) => stergeDestinatie(curent, id));
  }

  if (incarcare) {
    return <p className="stare">Se încarcă destinațiile...</p>;
  }

  if (eroare) {
    return <p className="stare eroare">{eroare}</p>;
  }

  const textCautat = cautare.trim().toLowerCase();
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(textCautat) ||
           d.tara.toLowerCase().includes(textCautat)
  );

  return (
    <main>
      <h1>City Explorer</h1>
      <Rezumat total={total} nevizitate={nevizitate} zile={zile} />
      <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />

      <Cautare
        valoare={cautare}
        onChange={(e) => setCautare(e.target.value)}
      />

      <PanouStatistici />

      {destinatii.length === 0 ? (
        <p className="gol">Nu există nicio destinație. Adaugă prima din formular.</p>
      ) : afisate.length === 0 ? (
        <p className="gol">Niciun rezultat pentru „{cautare}”.</p>
      ) : (
        <ListaDestinatii
          destinatii={afisate}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}