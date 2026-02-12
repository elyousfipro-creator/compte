# Pizza Business Tracker - React Version

Une application React moderne pour suivre les ventes et dépenses de votre business de pizza.

## 🚀 Installation

1. Installez les dépendances :
```bash
npm install
```

2. Démarrez l'application :
```bash
npm start
```

L'application s'ouvrira automatiquement dans votre navigateur à `http://localhost:3000`.

## 📋 Fonctionnalités

✅ **Configuration des prix modifiable** - Prix pour pizza L, XL, extra toppings et frais de livraison
✅ **Ajout de journées avec calcul automatique** - Calcul automatique du chiffre d'affaires et du profit
✅ **Résumé en temps réel** - Umsatz, Gewinn, Kassenbestand avec couleurs dynamiques
✅ **Tableau détaillé** - Vue complète avec coloration (vert/rouge) selon les résultats
✅ **Export CSV** - Compatible Excel avec toutes les données
✅ **Modales de confirmation** - Pour les suppressions avec sécurité
✅ **Toast notifications** - Feedback utilisateur élégant
✅ **Design responsive** - Adapté mobile et desktop
✅ **Persistance localStorage** - Données sauvegardées localement

## 🎨 Design

- Interface moderne avec effets glassmorphism
- Animations fluides et transitions élégantes
- Thème sombre avec accents colorés
- Typographie Inter pour une lisibilité optimale
- Grilles responsive pour tous les écrans

## 💾 Données

Les données sont automatiquement sauvegardées dans le localStorage du navigateur :
- Configuration des prix
- Historique des ventes
- Paramètres utilisateur

## 📱 Utilisation

1. **Configurez vos prix** dans la section Configuration
2. **Ajoutez vos journées** avec le formulaire d'ajout
3. **Consultez le résumé** pour voir vos statistiques globales
4. **Analysez le tableau** pour le détail des ventes
5. **Exportez en CSV** pour analyse externe

## 🔧 Technologies

- **React 18** - Framework JavaScript moderne
- **CSS3** - Animations et design responsive
- **LocalStorage** - Persistance des données
- **ES6+** - Syntaxe JavaScript moderne

## 📁 Structure du projet

```
pizza-business-tracker/
├── public/
│   └── index.html          # Template HTML
├── src/
│   ├── App.jsx             # Composant principal
│   ├── App.css             # Styles CSS
│   └── main.jsx            # Point d'entrée React
├── package.json            # Dépendances et scripts
└── README.md               # Documentation
```

## 🌟 Améliorations vs Version HTML

- **Gestion d'état React** - Plus robuste et maintenable
- **Components modulaires** - Code mieux organisé
- **Hooks React** - Logique réutilisable
- **Performance optimisée** - Re-rendu optimisé
- **Développement moderne** - Outils React écosystème
