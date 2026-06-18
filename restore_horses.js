(function restoreHorses() {
    const recovered = [
  {
    "id": 1771871771428,
    "name": "LUJURIA DE MARCAPASOS",
    "reg": "",
    "birth": "",
    "age": "",
    "breeder": "Criadero La Lujuria",
    "paso": "P4 - Paso Fino Colombiano",
    "location": "",
    "sex": "Hembra",
    "color": "",
    "father": "",
    "mother": "",
    "photo": null,
    "history": [
      {
        "type": "Medicamentos",
        "date": "2026-02-23",
        "details": "Domperidona 10 mg #300, administrar oral 30 tabletas una vez al dia durante 10 dias"
      },
      {
        "type": "Dieta Actual",
        "date": "2026-02-24",
        "details": "ALFALFA , se aade a su alimentacion diaria"
      }
    ]
  },
  {
    "id": 1771871887841,
    "name": "BUCEFALO DE LA LUJURIA",
    "reg": "",
    "birth": "2026-02-21",
    "age": "0 Aos, 0 Meses",
    "breeder": "Criadero La Lujuria",
    "paso": "P4 - Paso Fino Colombiano",
    "location": "",
    "sex": "Macho",
    "color": "",
    "father": "BARBAROJA  DE LA THANIA",
    "mother": "LUJURIA DE MARCAPASOS",
    "photo": "data:image/png;base64,...",
    "history": [
      {
        "type": "Medicamentos",
        "date": "2026-02-23",
        "details": "CALCIO 28, por laxitud"
      },
      {
        "type": "Medicamentos",
        "date": "2026-02-23",
        "details": "visita Neonatologo (lubricacin de intestino, tom muestras de sangre)e"
      }
    ]
  },
  {
    "id": 1771872045806,
    "name": "CONTROVERSIA",
    "reg": "",
    "birth": "2019-02-02",
    "age": "7 Aos, 0 Meses",
    "breeder": "Criadero La Lujuria",
    "paso": "P3 - Trocha Pura Colombiana",
    "location": "",
    "sex": "Hembra",
    "color": "",
    "father": "",
    "mother": "",
    "photo": null
  },
  {
    "id": 1771872471425,
    "name": "APOLO DE LA LUJURIA",
    "reg": "",
    "birth": "2025-12-12",
    "age": "0 Aos, 2 Meses",
    "breeder": "Criadero La Lujuria",
    "paso": "P3 - Trocha Pura Colombiana",
    "location": "",
    "sex": "Macho",
    "color": "",
    "father": "VINO NUEVO DE EMMANUEL",
    "mother": "CONTROVERSIA DE LOS SANTOS",
    "photo": "data:image/png;base64,...",
    "history": [
      {
        "type": "Suplementos",
        "date": "2026-02-24",
        "details": "Suplemento Natutal growth"
      }
    ],
    "zootecnic": {
      "fecha_nac": "2025-12-12",
      "hora_nac": "21:30",
      "fc": "81",
      "fr": "57",
      "temp": "38.4",
      "peso": "24",
      "alzada": ".8",
      "ombligo": "si",
      "placenta": "si",
      "peso_placenta": "",
      "info_extra": "Dificulta lactancia desde su madre, se esta implementado suplementos para su crecimiento"
    }
  },
  {
    "id": 1771872551299,
    "name": "LEYENDA DE LA LUJURIA",
    "reg": "",
    "birth": "2024-02-14",
    "age": "2 Aos, 0 Meses",
    "breeder": "Criadero La Lujuria",
    "paso": "P3 - Trocha Pura Colombiana",
    "location": "",
    "sex": "Macho",
    "color": "",
    "father": "AMOR INESPERADO",
    "mother": "CONTROVERSIA DE MESA DE LOS SANTOS",
    "photo": "data:image/png;base64,...",
    "history": [
      {
        "type": "Medicamentos",
        "date": "2025-12-15",
        "details": "Fertivet inyeccion #10 Aplicar intramuscular 2 frascos cada 8 dias durante 5 semanas"
      },
      {
        "type": "Suplementos",
        "date": "2025-12-15",
        "details": "Suplemento Nutristallyon, una copa oral durante 60 dias, hasta feb 15/26"
      }
    ]
  }
];
    
    let currentString = localStorage.getItem('my_horses');
    let current = currentString ? JSON.parse(currentString) : [];
    let added = 0;
    
    recovered.forEach(rh => {
        if (!current.find(ch => ch.name === rh.name)) {
            console.log('Restoring', rh.name);
            current.push(rh);
            added++;
        }
    });
    
    if (added > 0) {
        localStorage.setItem('my_horses', JSON.stringify(current));
        console.log('Restored', added, 'horses');
        if (typeof renderHorsesInline === 'function') {
            renderHorsesInline();
        }
    }
})();
