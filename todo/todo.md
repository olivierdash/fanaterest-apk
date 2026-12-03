# Todo : FanaTerest

## Base du projet (fait)
- [x] Environnement (Node, Ionic CLI, Android Studio)
- [x] Projet Ionic + Vue + TypeScript
- [x] Projet Firebase (Authentication + Firestore)
- [x] Connexion de l'appli à Firebase (src/firebase.ts)

## Fonctionnalités obligatoires (consigne du TP)

### 1. Login avec Firebase
- [x] Page de login et inscription par email (olivier) (en cours)
- [x] Déconnexion (olivier)
- [x] Redirection vers l'accueil après connexion (olivier)
- [x] Garder l'utilisateur connecté quand on rouvre l'appli (olivier)
- [x] Protéger les pages : renvoyer vers /login si l'utilisateur n'est pas connecté (olivier)
- [x] Messages d'erreur lisibles en français (ex. "Mot de passe incorrect" au lieu de auth/invalid-credential) (olivier)

### 2. Liste et fiche
- [ ] Page d'accueil / liste des images de tous les users (olivier)
- [ ] Page fiche : détail d'une image (titre, description, auteur, date) (à répartir)
- [ ] Navigation liste → fiche → retour (à répartir)
- [ ] Indicateur de chargement et message "Aucune image" quand la liste est vide (à répartir)
- [ ] Actualiser la liste en tirant l'écran vers le bas (à répartir)

### 3. Formulaire avec upload d'image
- [x] Formulaire d'ajout : titre, description, image (fana)
- [x] Upload d'image uniquement si l'user est connecté (fana)
- [x] Choisir la photo depuis la galerie ou la caméra (fana)
- [ ] Compte Cloudinary + envoi de l'image (à la place de Firebase Storage, bloqué par le forfait Blaze) (fana)
- [ ] Enregistrer le lien de l'image dans Firestore (fana)
- [ ] Validation : champs obligatoires, taille et type de fichier (fana)

### 4. Notifications et backend Firebase
- [ ] Notification quand une nouvelle image est ajoutée (Cloud Messaging) (à répartir)
- [ ] Demander la permission de notification au téléphone (à répartir)
- [ ] Règles de sécurité Firestore (le mode Test expire après 30 jours) (à répartir)

### Livrable
- [ ] Générer le fichier APK avec Android Studio (à répartir)
- [ ] Tester l'APK sur un vrai téléphone (à répartir)

## Profil utilisateur
- [ ] Page profil : email, nom, photo (fana)
- [ ] Modifier son nom d'affichage (fana)
- [ ] Voir la liste de ses propres images (fana)
- [ ] Supprimer ses propres images (fana)

## Qualité
- [ ] Type TypeScript pour une image (titre, description, lien, auteur, date) (à répartir)
- [ ] Un nom d'auteur affiché sur chaque image (à répartir)
- [ ] Icône et nom de l'application (à répartir)
- [ ] README avec les étapes d'installation (à répartir)

## Bonus (si le temps le permet)
- [ ] Connexion avec Google
- [ ] Modifier une image déjà publiée
- [ ] Likes ou favoris
- [ ] Recherche ou filtre par catégorie
- [ ] Mot de passe oublié (email de réinitialisation)
- [ ] Mode hors ligne (affichage des données déjà chargées)