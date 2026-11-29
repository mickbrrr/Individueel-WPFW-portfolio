# Portfolio API

## Technische informatie

- **Framework:** .NET 10
- **API-stijl:** ASP.NET Core Web API met Controllers
- **Architectuur:** Monolith met Controllers, Services en Data
- **Database:** SQL Server LocalDB
- **ORM:** Entity Framework Core
- **Authenticatie:** ASP.NET Core Identity met authenticatiecookies
- **Autorisatie:** Rollen Gast, Editor en Admin
- **API-documentatie:** Swagger UI (Swashbuckle.AspNetCore)
- **Automatisch testen:** xUnit en Microsoft.AspNetCore.Mvc.Testing
- **Testdatabase:** SQLite in-memory

## Benodigdheden

- .NET 10 SDK
- SQL Server LocalDB (Windows)
- Entity Framework Core CLI (`dotnet-ef`)

De geïnstalleerde versies kunnen worden gecontroleerd met:

```powershell
dotnet --version
dotnet ef --version
```

## Projectstructuur

De projecten `PortfolioApi` en `PortfolioApi.Tests`
staan samen in de solution `PortfolioSolution.slnx`.

De solution bevat beide projecten en kan worden
gecontroleerd met:

```powershell
dotnet sln PortfolioSolution.slnx list
``` 
De applicatie bestaat uit twee .NET-projecten:

**PortfolioApi**

- `Controllers`: verwerken HTTP-verzoeken en geven responses terug.
- `Services`: bevatten CRUD-bewerkingen en DTO-mapping.
- `Data`: bevat `AppDbContext` en `IdentitySeeder`.
- `Models`: bevat de entiteiten `Project` en `BlogPost`.
- `DTOs`: bevat invoer- en uitvoerobjecten.
- `Migrations`: bevat de EF Core-databasemigraties.

**PortfolioApi.Tests**

- `ProjectsTests.cs`: HTTP-tests voor de projectroutes.
- `BlogPostsTests.cs`: HTTP-tests voor de blogpostroutes.
- `AuthTests.cs`: tests voor registratie, rollen en login.
- `CustomWebApplicationFactory.cs`: configureert de API voor integratietests met een tijdelijke SQLite-database.

## Database configureren

De applicatie gebruikt SQL Server LocalDB met instantie `MSSQLLocalDB` en database `PortfolioDb`.

De connection string staat in `PortfolioApi/appsettings.json`.

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=PortfolioDb;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

In `Program.cs` wordt de verbinding geconfigureerd met `UseSqlServer()`.

`AppDbContext` erft van `IdentityDbContext<IdentityUser>`, zodat zowel projecten en blogposts als Identity-gebruikers en rollen via EF Core worden opgeslagen.

## Database aanmaken en migraties uitvoeren

Open een terminal in de map `PortfolioApi` en voer uit:

```powershell
dotnet ef database update
```

Deze opdracht past de bestaande migraties toe.

Het project bevat:

1. `InitialCreate`: maakt de tabellen voor projecten en blogposts aan.
2. `AddIdentityAndRoles`: voegt de tabellen voor ASP.NET Core Identity toe.

Onder andere de volgende tabellen worden gebruikt:

- `Projects`
- `BlogPosts`
- `AspNetUsers`
- `AspNetRoles`
- `AspNetUserRoles`

Bestaande migraties hoeven niet opnieuw met `dotnet ef migrations add` te worden aangemaakt.

## Applicatie starten

Open een terminal in de hoofdmap van de repository:

```powershell
cd PortfolioApi
dotnet run
```

De terminal toont het adres waarop de API draait.

Tijdens mijn lokale ontwikkeling gebruikte ik:

http://localhost:5156/swagger

Het poortnummer kan verschillen. Swagger UI is beschikbaar in de Development-omgeving.

## Authenticatie en gebruikersbeheer

Voor Assignment 4 is ASP.NET Core Identity toegevoegd om gebruikers te registreren en aan te melden.

De API heeft twee eigen authenticatieroutes:

| Methode | Endpoint | Functie |
|---|---|---|
| POST | `/api/Auth/register` | Nieuwe gebruiker registreren |
| POST | `/api/Auth/login` | Gebruiker aanmelden |

### Registratie

Bij registratie gebruikt de controller `UserManager<IdentityUser>`.

Een nieuw account krijgt automatisch de rol `Gast`.

Via publieke registratie kan een gebruiker zichzelf geen `Editor`- of `Admin`-rol geven.

### Login

De loginroute controleert de gegevens via `SignInManager<IdentityUser>`.

Bij een succesvolle login ontvangt de browser een authenticatiecookie.

Deze cookie wordt gebruikt om de aangemelde gebruiker bij volgende verzoeken te herkennen.

Na een rolwijziging moet de gebruiker opnieuw inloggen om de bijgewerkte rollen in de authenticatiecookie te krijgen.

## Rollen en autorisatie

De API gebruikt drie rollen:

| Rol | Rechten |
|---|---|
| Gast | Projecten en blogposts bekijken |
| Editor | Projecten en blogposts bekijken, aanmaken, wijzigen en verwijderen |
| Admin | Dezelfde CRUD-rechten als Editor |

De rollen worden bij het starten van de API gecontroleerd en indien nodig aangemaakt via `IdentitySeeder`.

De schrijfroutes zijn beveiligd met:

```csharp
[Authorize(Roles = "Editor,Admin")]
```

De GET-routes blijven publiek toegankelijk.

Een schrijfverzoek zonder geldige aanmelding krijgt `401 Unauthorized`.

Een aangemelde gebruiker zonder Editor- of Admin-rol krijgt `403 Forbidden`.

## Lokale Editor- en Admin-testgebruikers

Voor deze opdracht worden Editor- en Admin-rollen uitsluitend lokaal toegekend.

**Stap 1:** Start de API zodat de rollen Gast, Editor en Admin beschikbaar zijn.

**Stap 2:** Registreer twee testgebruikers via `/api/Auth/register`, met een zelfgekozen testwachtwoord:

- `editor.test@example.com`
- `admin.test@example.com`

Beide gebruikers krijgen eerst de rol Gast.

**Stap 3:** Open SQL Server Management Studio en maak verbinding met `(localdb)\MSSQLLocalDB`.

Selecteer de database `PortfolioDb`.

**Stap 4:** Voer lokaal dit SQL-script uit:

```sql
USE PortfolioDb;

BEGIN TRANSACTION;

INSERT INTO dbo.AspNetUserRoles (UserId, RoleId)
SELECT u.Id, r.Id
FROM dbo.AspNetUsers u
CROSS JOIN dbo.AspNetRoles r
WHERE u.Email = 'editor.test@example.com'
  AND r.Name = 'Editor'
  AND NOT EXISTS (
      SELECT 1 FROM dbo.AspNetUserRoles ur
      WHERE ur.UserId = u.Id AND ur.RoleId = r.Id
  );

INSERT INTO dbo.AspNetUserRoles (UserId, RoleId)
SELECT u.Id, r.Id
FROM dbo.AspNetUsers u
CROSS JOIN dbo.AspNetRoles r
WHERE u.Email = 'admin.test@example.com'
  AND r.Name = 'Admin'
  AND NOT EXISTS (
      SELECT 1 FROM dbo.AspNetUserRoles ur
      WHERE ur.UserId = u.Id AND ur.RoleId = r.Id
  );

COMMIT TRANSACTION;
```

Het script kent de extra rollen toe zonder dubbele koppelingen te maken. De Gast-rol blijft bestaan.

**Stap 5:** Controleer de rollen:

```sql
SELECT u.Email, r.Name AS RoleName
FROM dbo.AspNetUsers u
JOIN dbo.AspNetUserRoles ur ON u.Id = ur.UserId
JOIN dbo.AspNetRoles r ON ur.RoleId = r.Id;
```

Log daarna opnieuw in met de testgebruikers.

Dit is uitsluitend een lokale testprocedure. Wachtwoorden en authenticatiecookies mogen niet in de repository worden opgeslagen.

## API-endpoints

### Projecten

| Methode | Endpoint | Toegang |
|---|---|---|
| GET | `/api/projects` | Iedereen |
| GET | `/api/projects/{id}` | Iedereen |
| POST | `/api/projects` | Editor / Admin |
| PUT | `/api/projects/{id}` | Editor / Admin |
| DELETE | `/api/projects/{id}` | Editor / Admin |

### Blogposts

| Methode | Endpoint | Toegang |
|---|---|---|
| GET | `/api/blogposts` | Iedereen |
| GET | `/api/blogposts/{id}` | Iedereen |
| POST | `/api/blogposts` | Editor / Admin |
| PUT | `/api/blogposts/{id}` | Editor / Admin |
| DELETE | `/api/blogposts/{id}` | Editor / Admin |

Voor een onbekend ID wordt `404 Not Found` teruggegeven.

## Geautomatiseerd testen

Voor Assignment 4 is een apart xUnit-testproject gemaakt.

De tests gebruiken `WebApplicationFactory` om HTTP-verzoeken naar de API uit te voeren.

De tests controleren onder andere:

- Publieke GET-routes.
- GET-verzoeken met een onbekend ID.
- POST-verzoeken zonder aanmelding (401).
- POST-verzoeken als Gast (403).
- Toegestane POST-verzoeken voor Editor en Admin.
- PUT-verzoeken en de gewijzigde gegevens.
- DELETE-verzoeken en het verdwijnen van de gegevens.
- Ongeldige JSON.
- Registratie met de Gast-rol.
- Login met authenticatiecookie.

### Testdatabase

De integratietests gebruiken een tijdelijke SQLite in-memory database.

In `CustomWebApplicationFactory` wordt de normale databaseconfiguratie vervangen door de SQLite-configuratie.

In de Testing-omgeving worden de tabellen aangemaakt met `EnsureCreatedAsync()`.

Hierdoor gebruiken de tests een aparte database in plaats van de normale SQL Server-database.

### Tests uitvoeren

Open een terminal in de hoofdmap van de repository en voer uit:


```powershell
dotnet test PortfolioSolution.slnx
```


Bij de laatste uitgevoerde test waren de resultaten:

- **Totaal:** 12 tests
- **Geslaagd:** 12
- **Mislukt:** 0
- **Overgeslagen:** 0

De tests gebruiken de structuur Arrange, Act en Assert.

## Gebruikte architectuur

Ik heb gekozen voor ASP.NET Core Web API met Controllers en een meerlagenarchitectuur.

De belangrijkste lagen zijn:

1. **Controllers:** ontvangen HTTP-verzoeken, controleren waar nodig de toegang en bepalen de HTTP-response.
2. **Services:** verwerken CRUD-bewerkingen en DTO-mapping.
3. **Data:** bevat de EF Core-databasetoegang en de Identity-configuratie.

Bijvoorbeeld: bij `GET /api/projects` ontvangt `ProjectsController` het verzoek, roept `ProjectService.GetAllAsync()` aan en stuurt de resultaten als JSON terug.

De applicatie is monolithisch, omdat de controllers, services en datalaag samen in één ASP.NET Core Web API-project draaien.

## Gebruikte bronnen

- Microsoft Learn — ASP.NET Core Identity: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity
- Microsoft Learn — Identity Authentication for Web APIs: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-api-authorization
- Microsoft Learn — Role-Based Authorization: https://learn.microsoft.com/en-us/aspnet/core/security/authorization/roles
- Microsoft Learn — Integration Tests in ASP.NET Core: https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests
- Microsoft Learn — Testing with xUnit: https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-csharp-with-xunit

Deze documentatie is gebruikt als technische referentie voor Identity, autorisatie, EF Core en HTTP-integratietests.
