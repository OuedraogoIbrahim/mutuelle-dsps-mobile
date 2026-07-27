# Documentation API Mobile - Plateforme Nationale Mutuelles Sociales

## Table des matières

1. [Introduction](#introduction)
2. [Authentification](#authentification)
3. [Endpoint de Connexion](#endpoint-de-connexion)
4. [Endpoints Bénéficiaires](#endpoints-bénéficiaires)
5. [Endpoints Localités](#endpoints-localités)
6. [Endpoints Packs](#endpoints-packs)
7. [Codes d'erreur](#codes-derreur)
8. [Exemples de réponses](#exemples-de-réponses)

---

## Introduction

Cette documentation décrit les endpoints de l'API mobile pour la gestion des bénéficiaires, localités et packs de la Plateforme Nationale des Mutuelles Sociales.

**URL de base**: `http://localhost:8080/api/v1/mobile`

**Version**: 1.0

---

## Authentification

Tous les endpoints nécessitent une authentification par JWT token.

### Transmission du token

Le token JWT doit être envoyé dans le header `Authorization`:

```
Authorization: Bearer <JWT_TOKEN>
```

### Validation du token

- Le token est extrait du header `Authorization`
- Si le token est manquant ou invalide, l'endpoint retourne une erreur **401 Unauthorized**
- L'adhérent ID est extrait du token JWT pour l'authentification

---

## Endpoint de Connexion

### Connexion Adhérent Mobile

**Endpoint**: `POST /api/v1/auth/adherent/login`

**Description**: Authentifie un adhérent mobile sans mot de passe. L'adhérent est identifié par son nom, prénom et matricule.

**Méthode HTTP**: `POST`

**URL complète**: `http://localhost:8080/api/v1/auth/adherent/login`

> ⚠️ **Important**: Cet endpoint NE NÉCESSITE PAS de Bearer token en header. Il est utilisé uniquement pour obtenir le JWT token initial.

#### Paramètres de requête

| Champ     | Type   | Requis | Description                    |
| --------- | ------ | ------ | ------------------------------ |
| nom       | String | ✅     | Nom de l'adhérent              |
| prenom    | String | ✅     | Prénom de l'adhérent           |
| matricule | String | ✅     | Matricule unique de l'adhérent |

#### Body request (JSON)

```json
{
  "nom": "Ouedraogo",
  "prenom": "Moussa",
  "matricule": "MAT123456"
}
```

#### Réponse 200 OK

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "expiresAt": "2026-04-03T14:30:00Z",
  "adherent": {
    "id": "d1e4c8e3-8c5e-11ec-81d3-0242ac130003",
    "matricule": "MAT123456",
    "nom": "Ouedraogo",
    "prenom": "Moussa",
    "sexe": "M",
    "dateNaissance": "1990-05-15",
    "email": "moussa.ouedraogo@example.com",
    "telephone": "+223 7X XXX XXXX",
    "profession": "Infirmier",
    "adresse": "Rue 123",
    "ville": "Bamako",
    "mutuelleId": "m1e4c8e3-8c5e-11ec-81d3-0242ac130003",
    "mutuelleName": "Mutuelle COCEM",
    "statut": "ACTIF",
    "dateAdhesion": "2020-01-15",
    "photoUrl": "/uploads/photos/matricule123456.jpg"
  }
}
```

#### Réponse 403 Forbidden

```json
{
  "success": false,
  "message": "Les informations sont invalides",
  "error": "INVALID_CREDENTIALS"
}
```

#### Réponse 403 Account Disabled

```json
{
  "success": false,
  "message": "Votre compte a été désactivé. Veuillez contacter l'administrateur.",
  "error": "ACCOUNT_DISABLED"
}
```

#### Réponse 500 Internal Server Error

```json
{
  "success": false,
  "message": "Erreur de connexion: [détail de l'erreur]",
  "error": "LOGIN_ERROR",
  "exceptionType": "RuntimeException",
  "stackTrace": "..."
}
```

#### Utilisations du token

Après une connexion réussie, utilisez le `accessToken` pour authentifier les requêtes aux autres endpoints:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Notes importantes

- **Pas de mot de passe**: L'authentification mobile est basée sur l'identité (nom, prénom, matricule), pas sur un mot de passe
- **Durée d'expiration**: Le token expire après le délai indiqué dans `expiresIn` (en secondes, généralement 24h)
- **Date d'expiration ISO**: Le champ `expiresAt` indique la date et heure exactes d'expiration du token au format ISO 8601
- **Type de token**: Tous les tokens mobiles sont du type "Bearer"
- **Renouvellement**: Quand le token expire, l'utilisateur doit se reconnecter avec ce même endpoint

---

## Endpoints Bénéficiaires

### 1. Récupérer tous les bénéficiaires

**Endpoint**: `GET /beneficiaires`

**Description**: Récupère la liste complète des bénéficiaires (adhérent + personnes à charge) avec leur statut de cotisation.

**Headers requis**:

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Paramètres**: Aucun

**Code de succès**: `200 OK`

**Réponse réussie**:

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "type": "ADHERENT",
      "matricule": "2024001",
      "nom": "Ouedraogo",
      "prenom": "Jean",
      "sexe": "M",
      "dateNaissance": "1985-05-15",
      "email": "jean.ouedraogo@email.com",
      "telephone": "+225789456123",
      "statut": "ACTIF",
      "photoUrl": "/uploads/photos/550e8400-e29b-41d4-a716-446655440000.jpg",
      "localiteNom": "Abidjan",
      "lieuNaissance": "Yamoussoukro",
      "estAJourCotisation": true,
      "profession": "Ingénieur",
      "adresse": "Rue du Commerce",
      "ville": "Abidjan"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "type": "PERSONNE_A_CHARGE",
      "matricule": "PAC_ABC12345",
      "nom": "Ouedraogo",
      "prenom": "Marie",
      "sexe": "F",
      "dateNaissance": "2010-03-20",
      "email": "marie.ouedraogo@email.com",
      "telephone": "+225789456124",
      "statut": "ACTIF",
      "photoUrl": "/uploads/photos/660e8400-e29b-41d4-a716-446655440001.jpg",
      "localiteNom": "Abidjan",
      "lieuNaissance": "Abidjan",
      "estAJourCotisation": true,
      "lienParente": "FILLE",
      "situationMatrimoniale": "CELIBATAIRE",
      "fonction": "Student"
    }
  ]
}
```

**Réponse d'erreur - Token manquant** (`401`):

```json
{
  "success": false,
  "error": "TOKEN_MISSING",
  "message": "Token JWT manquant. Veuillez vous connecter."
}
```

**Réponse d'erreur - Token invalide** (`401`):

```json
{
  "success": false,
  "error": "TOKEN_INVALID",
  "message": "Token JWT invalide ou expiré"
}
```

---

### 2. Créer une personne à charge

**Endpoint**: `POST /beneficiaires`

**Description**: Crée une nouvelle personne à charge avec une photo pour l'adhérent courant.

**Headers requis**:

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data
```

**Body (form-data)**:

- `data` (JSON, requis): Données de la personne à charge
- `photo` (file, requis): Photo de la personne à charge

**Format du JSON `data`**:

```json
{
  "nom": "Ouedraogo",
  "prenom": "Marc",
  "sexe": "M",
  "dateNaissance": "2008-07-10",
  "email": "marc.ouedraogo@email.com",
  "telephone": "+225789456125",
  "lienParente": "FILS",
  "situationMatrimoniale": "CELIBATAIRE",
  "fonction": "Student"
}
```

**Paramètres du formulaire**:
| Paramètre | Type | Obligatoire | Description |
|-----------|------|-------------|-------------|
| data | JSON | Oui | Objet contenant les données |
| photo | File | Oui | Image (JPG, PNG, etc.) |

**Champs du JSON `data`**:
| Champ | Type | Obligatoire | Description |
|-------|------|-------------|-------------|
| nom | String | Oui | Nom de la personne |
| prenom | String | Oui | Prénom de la personne |
| sexe | String | Oui | M ou F |
| dateNaissance | String | Oui | Format: YYYY-MM-DD |
| email | String | Non | Adresse email |
| telephone | String | Non | Numéro de téléphone |
| lienParente | String | Oui | Lien de parenté (FILS, FILLE, PARENT, AUTRE) |
| situationMatrimoniale | String | Non | CELIBATAIRE, MARIE, DIVORCEE, VEUVE |
| fonction | String | Non | Fonction ou profession |

**Code de succès**: `201 Created`

**Réponse réussie**:

```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "type": "PERSONNE_A_CHARGE",
  "matricule": "PAC_XYZ78901",
  "nom": "Ouedraogo",
  "prenom": "Marc",
  "sexe": "M",
  "dateNaissance": "2008-07-10",
  "email": "marc.ouedraogo@email.com",
  "telephone": "+225789456125",
  "statut": "ACTIF",
  "photoUrl": "/uploads/personnes-a-charge/770e8400-e29b-41d4-a716-446655440002.jpg",
  "localiteNom": "Abidjan",
  "lieuNaissance": null,
  "estAJourCotisation": false,
  "lienParente": "FILS",
  "situationMatrimoniale": "CELIBATAIRE",
  "fonction": "Student"
}
```

**Réponse d'erreur** (`400`):

```json
{
  "success": false,
  "error": "INVALID_DATA",
  "message": "Données invalides: nom est obligatoire"
}
```

---

### 3. Supprimer une personne à charge

**Endpoint**: `DELETE /beneficiaires/{personneAChargeId}`

**Description**: Supprime (soft delete) une personne à charge. L'adhérent ID est extrait du JWT token pour vérification.

**Headers requis**:

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Paramètres de route**:
| Paramètre | Type | Description |
|-----------|------|-------------|
| personneAChargeId | UUID | ID de la personne à charge à supprimer |

**Code de succès**: `204 No Content`

**Réponse réussie**: (Aucun corps)

**Réponse d'erreur** (`400`):

```json
{
  "success": false,
  "error": "INVALID_REQUEST",
  "message": "Personne à charge non trouvée ou déjà supprimée"
}
```

---

### 4. Récupérer l'historique de cotisation

**Endpoint**: `GET /beneficiaires/historique`

**Description**: Récupère l'historique complet des cotisations de l'adhérent et ses personnes à charge, trié par date de paiement (plus récente d'abord).

**Headers requis**:

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Paramètres**: Aucun

**Code de succès**: `200 OK`

**Réponse réussie**:

```json
{
  "success": true,
  "data": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440003",
      "type": "ADHERENT",
      "nom": "Ouedraogo",
      "prenom": "Jean",
      "annee": 2024,
      "montantCotisation": 50000,
      "montantPaye": 50000,
      "statut": "PAYEE",
      "datePaiement": "2024-01-15T10:30:00",
      "dateDebutSoins": "2024-01-01T00:00:00",
      "methodePaiement": "Virement",
      "createdAt": "2024-01-10T09:00:00",
      "estStandard": true,
      "packNom": "Standard"
    },
    {
      "id": "880e8400-e29b-41d4-a716-446655440004",
      "type": "PERSONNE_A_CHARGE",
      "nom": "Ouedraogo",
      "prenom": "Marie",
      "annee": 2024,
      "montantCotisation": 30000,
      "montantPaye": 30000,
      "statut": "PAYEE",
      "datePaiement": "2024-01-20T11:15:00",
      "dateDebutSoins": "2024-01-01T00:00:00",
      "methodePaiement": "Mobile Money",
      "createdAt": "2024-01-18T14:20:00",
      "estStandard": false,
      "packNom": "Pack Premium"
    }
  ],
  "count": 2
}
```

**Réponse d'erreur** (`400`):

```json
{
  "success": false,
  "error": "INVALID_REQUEST",
  "message": "Adhérent non trouvé"
}
```

---

## Endpoints Localités

### Récupérer les localités disponibles

**Endpoint**: `GET /localites`

**Description**: Récupère la liste des localités associées à la mutuelle de l'adhérent courant.

**Headers requis**:

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Paramètres**: Aucun

**Code de succès**: `200 OK`

**Réponse réussie**:

```json
{
  "success": true,
  "data": [
    {
      "id": "990e8400-e29b-41d4-a716-446655440005",
      "nom": "Abidjan"
    },
    {
      "id": "990e8400-e29b-41d4-a716-446655440006",
      "nom": "Yamoussoukro"
    },
    {
      "id": "990e8400-e29b-41d4-a716-446655440007",
      "nom": "Bouaké"
    }
  ]
}
```

**Réponse d'erreur** (`400`):

```json
{
  "success": false,
  "error": "INVALID_REQUEST",
  "message": "Adhérent non trouvé"
}
```

---

## Endpoints Packs

### Récupérer les packs disponibles

**Endpoint**: `GET /packs`

**Description**: Récupère la liste des packs d'assurance disponibles pour la mutuelle de l'adhérent courant.

**Headers requis**:

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Paramètres**: Aucun

**Code de succès**: `200 OK`

**Réponse réussie**:

```json
{
  "success": true,
  "data": [
    {
      "id": "aa0e8400-e29b-41d4-a716-446655440008",
      "libelle": "Pack Standard",
      "description": "Couverture médicale de base",
      "prix": 50000
    },
    {
      "id": "aa0e8400-e29b-41d4-a716-446655440009",
      "libelle": "Pack Premium",
      "description": "Couverture médicale complète avec hospitalisation",
      "prix": 75000
    },
    {
      "id": "aa0e8400-e29b-41d4-a716-446655440010",
      "libelle": "Pack Plus",
      "description": "Couverture étendue avec frais dentaires et optiques",
      "prix": 100000
    }
  ]
}
```

**Réponse d'erreur** (`400`):

```json
{
  "success": false,
  "error": "INVALID_REQUEST",
  "message": "Adhérent non trouvé ou mutuelle non définie"
}
```

---

## Codes d'erreur

| Code HTTP | Erreur          | Signification                                |
| --------- | --------------- | -------------------------------------------- |
| 200       | -               | Requête réussie                              |
| 201       | -               | Ressource créée avec succès                  |
| 204       | -               | Suppression réussie (pas de contenu)         |
| 400       | INVALID_DATA    | Données invalides ou manquantes              |
| 400       | INVALID_REQUEST | Requête invalide (adhérent non trouvé, etc.) |
| 401       | TOKEN_MISSING   | Token JWT manquant                           |
| 401       | TOKEN_INVALID   | Token JWT invalide ou expiré                 |
| 500       | INTERNAL_ERROR  | Erreur serveur interne                       |

---

## Exemples de réponses

### Codes de succès

**200 OK**: Requête réussie avec données

```json
{
  "success": true,
  "data": { ... },
  "count": 10
}
```

**201 Created**: Ressource créée

```json
{
  "id": "...",
  "type": "PERSONNE_A_CHARGE",
  ...
}
```

**204 No Content**: Suppression réussie (aucun corps de réponse)

### Codes d'erreur

**401 Unauthorized**: Authentification requise

```json
{
  "success": false,
  "error": "TOKEN_MISSING",
  "message": "Token JWT manquant. Veuillez vous connecter."
}
```

**400 Bad Request**: Données invalides

```json
{
  "success": false,
  "error": "INVALID_DATA",
  "message": "Description détaillée de l'erreur"
}
```

**500 Internal Server Error**: Erreur serveur

```json
{
  "success": false,
  "error": "INTERNAL_ERROR",
  "message": "Détails de l'erreur"
}
```

---

## Structure des DTOs

### BeneficiaryDTO

```java
{
  "id": UUID,
  "type": String,                    // ADHERENT ou PERSONNE_A_CHARGE
  "matricule": String,
  "nom": String,
  "prenom": String,
  "sexe": String,                    // M ou F
  "dateNaissance": LocalDateTime,
  "email": String,
  "telephone": String,
  "statut": String,
  "photoUrl": String,
  "localiteNom": String,
  "lieuNaissance": String,
  "estAJourCotisation": Boolean,

  // Champs pour ADHERENT uniquement
  "profession": String,
  "adresse": String,
  "ville": String,

  // Champs pour PERSONNE_A_CHARGE uniquement
  "lienParente": String,
  "situationMatrimoniale": String,
  "fonction": String
}
```

### CotisationHistoriqueDTO

```java
{
  "id": UUID,
  "type": String,                    // ADHERENT ou PERSONNE_A_CHARGE
  "nom": String,
  "prenom": String,
  "annee": Integer,
  "montantCotisation": BigDecimal,
  "montantPaye": BigDecimal,
  "statut": String,
  "datePaiement": LocalDateTime,
  "dateDebutSoins": LocalDateTime,
  "methodePaiement": String,
  "createdAt": LocalDateTime,
  "estStandard": Boolean,            // true si pack standard
  "packNom": String                  // "Standard" ou nom du pack
}
```

### LocaliteDTO

```java
{
  "id": UUID,
  "nom": String
}
```

### PackDTO

```java
{
  "id": UUID,
  "libelle": String,
  "description": String,
  "prix": BigDecimal
}
```

---

## Notes importantes

1. **Authentification JWT**: Tous les endpoints requirent un JWT token valide dans le header `Authorization`
2. **Soft Delete**: La suppression de personnes à charge est une "soft delete" (enregistrement logique)
3. **Photos**: Les photos doivent être envoyées en multipart/form-data
4. **Localités et Packs**: Filtrés selon la mutuelle de l'adhérent courant
5. **Cotisation à jour**: Basée sur la logique `dateDebutSoins + 12 mois >= date actuelle`

---

## Versions d'utilisation

**Date de documentation**: 2 avril 2026  
**Version API**: 1.0  
**Endpoints implémentés**: 6
