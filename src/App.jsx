import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // État de l'application
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem('pizzaEntries');
    return saved ? JSON.parse(saved) : [];
  });

  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('pizzaConfig');
    return saved ? JSON.parse(saved) : {
      preisL: 5.00,
      preisXL: 10.00,
      extraTopp: 1.00,
      liefergeb: 2.00,
      startKasse: 685.47
    };
  });

  // État du formulaire
  const [formData, setFormData] = useState({
    datum: new Date().toISOString().split('T')[0],
    ausgaben: '0',
    bestandL: '0',
    bestandXL: '0',
    verkaufL: '0',
    verkaufXL: '0',
    extraToppCount: '0',
    liefergebCount: '0',
    trinkgeld: '0',
    eigenbedarf: '0',
    notiz: ''
  });

  // États pour les modales et toasts
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', text: '', onConfirm: null });
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Effet pour sauvegarder les données
  useEffect(() => {
    localStorage.setItem('pizzaEntries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem('pizzaConfig', JSON.stringify(config));
  }, [config]);

  // Utilitaires
  const formatEuro = (amount) => {
    return amount.toLocaleString('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    });
  };

  const formatDate = (dateStr) => {
    const parts = dateStr.split('-');
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  };

  const showNotification = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const showConfirmationModal = (title, text, onConfirm) => {
    setModalContent({ title, text, onConfirm });
    setShowModal(true);
  };

  // Gestion de la configuration
  const updateConfig = () => {
    const newConfig = {
      preisL: parseFloat(document.getElementById('preisL').value) || 0,
      preisXL: parseFloat(document.getElementById('preisXL').value) || 0,
      extraTopp: parseFloat(document.getElementById('extraTopp').value) || 0,
      liefergeb: parseFloat(document.getElementById('liefergeb').value) || 0,
      startKasse: parseFloat(document.getElementById('startKasse').value) || 0
    };

    setConfig(newConfig);
    recalculateAll(newConfig);
    showNotification('⚙️ Configuration mise à jour !');
  };

  const recalculateAll = (newConfig) => {
    const updatedEntries = entries.map(entry => {
      const umsatz = (entry.verkaufL * newConfig.preisL) +
                     (entry.verkaufXL * newConfig.preisXL) +
                     (entry.extraToppCount * newConfig.extraTopp) +
                     (entry.liefergebCount * newConfig.liefergeb) +
                     entry.trinkgeld;
      return {
        ...entry,
        umatz: umsatz,
        gewinn: umsatz - entry.ausgaben
      };
    });
    setEntries(updatedEntries);
  };

  // Gestion du formulaire
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addEntry = () => {
    if (!formData.datum) {
      showNotification('⚠️ Bitte Datum auswählen!');
      return;
    }

    const ausgaben = parseFloat(formData.ausgaben) || 0;
    const verkaufL = parseInt(formData.verkaufL) || 0;
    const verkaufXL = parseInt(formData.verkaufXL) || 0;
    const extraToppCount = parseInt(formData.extraToppCount) || 0;
    const liefergebCount = parseInt(formData.liefergebCount) || 0;
    const trinkgeld = parseFloat(formData.trinkgeld) || 0;
    const eigenbedarf = parseFloat(formData.eigenbedarf) || 0;

    const umsatz = (verkaufL * config.preisL) +
                   (verkaufXL * config.preisXL) +
                   (extraToppCount * config.extraTopp) +
                   (liefergebCount * config.liefergeb) +
                   trinkgeld;

    const gewinn = umsatz - ausgaben;

    const newEntry = {
      id: Date.now(),
      datum: formData.datum,
      ausgaben,
      bestandL: parseInt(formData.bestandL) || 0,
      bestandXL: parseInt(formData.bestandXL) || 0,
      verkaufL,
      verkaufXL,
      extraToppCount,
      liefergebCount,
      trinkgeld,
      umsatz,
      gewinn,
      eigenbedarf,
      notiz: formData.notiz.trim()
    };

    const updatedEntries = [...entries, newEntry].sort((a, b) => a.datum.localeCompare(b.datum));
    setEntries(updatedEntries);
    resetForm();
    showNotification('🍕 Journée ajoutée avec succès !');
  };

  const resetForm = () => {
    setFormData({
      datum: new Date().toISOString().split('T')[0],
      ausgaben: '0',
      bestandL: '0',
      bestandXL: '0',
      verkaufL: '0',
      verkaufXL: '0',
      extraToppCount: '0',
      liefergebCount: '0',
      trinkgeld: '0',
      eigenbedarf: '0',
      notiz: ''
    });
  };

  // Suppression
  const deleteEntry = (id) => {
    showConfirmationModal(
      '🗑️ Supprimer cette entrée ?',
      'Cette action est irréversible.',
      () => {
        setEntries(entries.filter(e => e.id !== id));
        setShowModal(false);
        showNotification('🗑️ Entrée supprimée !');
      }
    );
  };

  const clearAll = () => {
    if (entries.length === 0) {
      showNotification('📋 Aucune entrée à supprimer.');
      return;
    }

    showConfirmationModal(
      '⚠️ Tout supprimer ?',
      `Tu vas supprimer ${entries.length} entrée(s). Cette action est irréversible !`,
      () => {
        setEntries([]);
        setShowModal(false);
        showNotification('🗑️ Toutes les entrées ont été supprimées !');
      }
    );
  };

  // Export CSV
  const exportCSV = () => {
    if (entries.length === 0) {
      showNotification('📋 Aucune donnée à exporter.');
      return;
    }

    const headers = [
      'Datum', 'Ausgaben', 'Bestand_L', 'Bestand_XL',
      'Verkauf_L', 'Verkauf_XL', 'Extra_Toppings', 'Lieferungen',
      'Trinkgeld', 'Umsatz', 'Gewinn', 'Eigenbedarf', 'Notiz'
    ];

    let csv = headers.join(';') + '\n';

    entries.forEach(entry => {
      csv += [
        entry.datum,
        entry.ausgaben.toFixed(2).replace('.', ','),
        entry.bestandL,
        entry.bestandXL,
        entry.verkaufL,
        entry.verkaufXL,
        entry.extraToppCount,
        entry.liefergebCount,
        entry.trinkgeld.toFixed(2).replace('.', ','),
        entry.umsatz.toFixed(2).replace('.', ','),
        entry.gewinn.toFixed(2).replace('.', ','),
        entry.eigenbedarf.toFixed(2).replace('.', ','),
        `"${entry.notiz || ''}"`
      ].join(';') + '\n';
    });

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pizza-tracker-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    showNotification('📥 CSV exporté avec succès !');
  };

  // Calculs pour le résumé
  const calculateSummary = () => {
    let totalUmsatz = 0;
    let totalAusgaben = 0;
    let totalGewinn = 0;
    let totalL = 0;
    let totalXL = 0;
    let totalEigenbedarf = 0;

    entries.forEach(entry => {
      totalUmsatz += entry.umsatz;
      totalAusgaben += entry.ausgaben;
      totalGewinn += entry.gewinn;
      totalL += entry.verkaufL;
      totalXL += entry.verkaufXL;
      totalEigenbedarf += entry.eigenbedarf;
    });

    const currentKasse = config.startKasse + totalGewinn - totalEigenbedarf;

    return {
      totalUmsatz,
      totalAusgaben,
      totalGewinn,
      currentKasse,
      totalL,
      totalXL
    };
  };

  const summary = calculateSummary();

  return (
    <div className="container">
      {/* HEADER */}
      <header>
        <div className="header-glow"></div>
        <h1>🍕 Pizza Business Tracker</h1>
        <p className="subtitle">Gestion automatique de tes ventes & dépenses</p>
      </header>

      {/* PRIX CONFIG */}
      <section className="config-section">
        <h2>⚙️ Configuration des prix</h2>
        <div className="config-grid">
          <div className="config-item">
            <label htmlFor="preisL">Preis L (€)</label>
            <input type="number" id="preisL" defaultValue={config.preisL} step="0.01" min="0" />
          </div>
          <div className="config-item">
            <label htmlFor="preisXL">Preis XL (€)</label>
            <input type="number" id="preisXL" defaultValue={config.preisXL} step="0.01" min="0" />
          </div>
          <div className="config-item">
            <label htmlFor="extraTopp">Extra Topping (€)</label>
            <input type="number" id="extraTopp" defaultValue={config.extraTopp} step="0.01" min="0" />
          </div>
          <div className="config-item">
            <label htmlFor="liefergeb">Liefergebühr (€)</label>
            <input type="number" id="liefergeb" defaultValue={config.liefergeb} step="0.01" min="0" />
          </div>
          <div className="config-item">
            <label htmlFor="startKasse">Kassenbestand initial (€)</label>
            <input type="number" id="startKasse" defaultValue={config.startKasse} step="0.01" min="0" />
          </div>
        </div>
        <button className="btn-config" onClick={updateConfig}>💾 Mettre à jour</button>
      </section>

      {/* FORMULAIRE AJOUT */}
      <section className="add-section">
        <h2>➕ Ajouter une journée</h2>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="datum">Datum</label>
            <input type="date" id="datum" name="datum" value={formData.datum} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label htmlFor="ausgaben">Ausgaben (€)</label>
            <input type="number" id="ausgaben" name="ausgaben" value={formData.ausgaben} onChange={handleInputChange} step="0.01" min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="bestandL">Bestand L</label>
            <input type="number" id="bestandL" name="bestandL" value={formData.bestandL} onChange={handleInputChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="bestandXL">Bestand XL</label>
            <input type="number" id="bestandXL" name="bestandXL" value={formData.bestandXL} onChange={handleInputChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="verkaufL">Verkauf L</label>
            <input type="number" id="verkaufL" name="verkaufL" value={formData.verkaufL} onChange={handleInputChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="verkaufXL">Verkauf XL</label>
            <input type="number" id="verkaufXL" name="verkaufXL" value={formData.verkaufXL} onChange={handleInputChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="extraToppCount">Extra Toppings</label>
            <input type="number" id="extraToppCount" name="extraToppCount" value={formData.extraToppCount} onChange={handleInputChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="liefergebCount">Lieferungen</label>
            <input type="number" id="liefergebCount" name="liefergebCount" value={formData.liefergebCount} onChange={handleInputChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="trinkgeld">Trinkgeld (€)</label>
            <input type="number" id="trinkgeld" name="trinkgeld" value={formData.trinkgeld} onChange={handleInputChange} step="0.01" min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="eigenbedarf">Eigenbedarf (€)</label>
            <input type="number" id="eigenbedarf" name="eigenbedarf" value={formData.eigenbedarf} onChange={handleInputChange} step="0.01" min="0" />
          </div>
          <div className="form-group full-width">
            <label htmlFor="notiz">Notiz</label>
            <input type="text" id="notiz" name="notiz" value={formData.notiz} onChange={handleInputChange} placeholder="z.B. 2 L gratis gegeben" />
          </div>
        </div>
        <button className="btn-add" onClick={addEntry}>🍕 Ajouter la journée</button>
      </section>

      {/* RÉSUMÉ */}
      <section className="summary-section">
        <h2>📊 Résumé global</h2>
        <div className="summary-grid">
          <div className="summary-card green">
            <div className="card-icon">💰</div>
            <span className="summary-label">Umsatz Total</span>
            <span className="summary-value">{formatEuro(summary.totalUmsatz)}</span>
          </div>
          <div className="summary-card red">
            <div className="card-icon">📉</div>
            <span className="summary-label">Ausgaben Total</span>
            <span className="summary-value">{formatEuro(summary.totalAusgaben)}</span>
          </div>
          <div className="summary-card blue">
            <div className="card-icon">📈</div>
            <span className="summary-label">Gewinn Total</span>
            <span className="summary-value" style={{ color: summary.totalGewinn >= 0 ? '#48c78e' : '#f14668' }}>
              {formatEuro(summary.totalGewinn)}
            </span>
          </div>
          <div className="summary-card gold">
            <div className="card-icon">🏦</div>
            <span className="summary-label">Kassenbestand</span>
            <span className="summary-value" style={{ color: summary.currentKasse >= 0 ? '#ffb74d' : '#f14668' }}>
              {formatEuro(summary.currentKasse)}
            </span>
          </div>
          <div className="summary-card purple">
            <div className="card-icon">🍕</div>
            <span className="summary-label">Pizzas L vendues</span>
            <span className="summary-value">{summary.totalL}</span>
          </div>
          <div className="summary-card orange">
            <div className="card-icon">🍕</div>
            <span className="summary-label">Pizzas XL vendues</span>
            <span className="summary-value">{summary.totalXL}</span>
          </div>
        </div>
      </section>

      {/* TABLEAU */}
      <section className="table-section">
        <h2>📋 Journal des ventes</h2>
        <div className="table-wrapper">
          <table id="dataTable">
            <thead>
              <tr>
                <th>Datum</th>
                <th>Ausgaben</th>
                <th>Best. L</th>
                <th>Best. XL</th>
                <th>Verk. L</th>
                <th>Verk. XL</th>
                <th>Extra T.</th>
                <th>Liefer.</th>
                <th>Trinkgeld</th>
                <th>Umsatz</th>
                <th>Gewinn</th>
                <th>Kasse</th>
                <th>Eigenb.</th>
                <th>Notiz</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan="15" className="empty-msg">Aucune entrée. Ajoute ta première journée ! 🍕</td>
                </tr>
              ) : (
                (() => {
                  let runningKasse = config.startKasse;
                  return entries.map((entry, index) => {
                    runningKasse = runningKasse + entry.gewinn - entry.eigenbedarf;
                    const gewinnClass = entry.gewinn >= 0 ? 'positive' : 'negative';
                    const kasseClass = runningKasse >= 0 ? 'positive' : 'negative';
                    
                    return (
                      <tr key={entry.id} className="row-enter" style={{ animationDelay: `${index * 0.03}s` }}>
                        <td>{formatDate(entry.datum)}</td>
                        <td className="negative">{formatEuro(entry.ausgaben)}</td>
                        <td>{entry.bestandL}</td>
                        <td>{entry.bestandXL}</td>
                        <td>{entry.verkaufL}</td>
                        <td>{entry.verkaufXL}</td>
                        <td>{entry.extraToppCount}</td>
                        <td>{entry.liefergebCount}</td>
                        <td className="neutral">{formatEuro(entry.trinkgeld)}</td>
                        <td className="positive">{formatEuro(entry.umsatz)}</td>
                        <td className={gewinnClass}>{formatEuro(entry.gewinn)}</td>
                        <td className={kasseClass}>{formatEuro(runningKasse)}</td>
                        <td>{formatEuro(entry.eigenbedarf)}</td>
                        <td className="notiz-cell" title={entry.notiz || ''}>{entry.notiz || '—'}</td>
                        <td><button className="btn-delete" onClick={() => deleteEntry(entry.id)}>✕</button></td>
                      </tr>
                    );
                  });
                })()
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* EXPORT */}
      <section className="export-section">
        <button className="btn-export" onClick={exportCSV}>📥 Exporter CSV</button>
        <button className="btn-reset" onClick={resetForm}>🔄 Réinitialiser formulaire</button>
        <button className="btn-danger" onClick={clearAll}>🗑️ Tout supprimer</button>
      </section>

      {/* FOOTER */}
      <footer>
        <p>Made with ❤️ for Pizza Lovers — Données sauvegardées localement</p>
      </footer>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay active" onClick={(e) => e.target.className === 'modal-overlay active' && setShowModal(false)}>
          <div className="modal">
            <h3>{modalContent.title}</h3>
            <p>{modalContent.text}</p>
            <div className="modal-buttons">
              <button className="btn-modal-cancel" onClick={() => setShowModal(false)}>Annuler</button>
              <button className="btn-modal-confirm" onClick={modalContent.onConfirm}>Confirmer</button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {showToast && (
        <div className="toast show">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
