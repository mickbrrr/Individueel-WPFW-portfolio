# Portfolio Website

Deze repository bevat de React-frontend en de bestaande ASP.NET Core Portfolio API. Bezoekers kunnen projecten en blogposts bekijken. Aangemelde gebruikers met de rol Editor of Admin kunnen deze gegevens ook aanmaken, wijzigen en verwijderen.

## Technische informatie

- **Frontend:** React met Vite
- **Routing:** React Router
- **API-communicatie:** Fetch API via een Vite-proxy
- **Framework backend:** .NET 10
- **API-stijl:** ASP.NET Core Web API met Controllers
- **Architectuur backend:** monolith met Controllers, Services en Data
- **Database:** SQL Server LocalDB
- **ORM:** Entity Framework Core
- **Authenticatie:** ASP.NET Core Identity met authenticatiecookies
- **Autorisatie:** Rollen Gast, Editor en Admin
- **CSRF-beveiliging:** ASP.NET Core Antiforgery
- **API-documentatie:** Swagger UI (Swashbuckle.AspNetCore)
- **Automatisch testen:** xUnit en Microsoft.AspNetCore.Mvc.Testing
- **Testdatabase:** SQLite in-memory

## Benodigdheden

- .NET 10 SDK
- SQL Server LocalDB (Windows)
- Entity Framework Core CLI (`dotnet-ef`)
- Node.js en npm (een versie die compatibel is met de Vite-versie in `frontend/package.json`)
- SQL Server Management Studio (SSMS) voor het lokaal toekennen van testrollen

De geïnstalleerde versies kunnen worden gecontroleerd met:

```powershell
dotnet --version
dotnet ef --version
node --version
npm --version
```

## Projectstructuur

De projecten `PortfolioApi` en `PortfolioApi.Tests`
staan samen in de solution `PortfolioSolution.slnx`.

De solution bevat beide projecten en kan worden
gecontroleerd met:

```powershell
dotnet sln PortfolioSolution.slnx list
```
De repository bevat twee .NET-projecten en een React-frontend:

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

**frontend**

- React-pagina's en componenten voor de lijsten, details, formulieren en navigatie.
- `ProjectListPage.jsx`, `ProjectDetailPage.jsx`, `BlogPostListPage.jsx` en `BlogPostDetailPage.jsx`: tonen projecten en blogposts en verwerken gebruikersacties.
- `ProjectForm.jsx` en `BlogPostForm.jsx`: formulieren voor toevoegen en wijzigen.
- `projectsApi.js` en `blogpostsApi.js`: API-functies voor CRUD-bewerkingen.
- `authApi.js`: API-functies voor registratie, login, logout en de huidige gebruiker.
- `apiClient.js`: centrale HTTP-client voor JSON, cookies, CSRF-tokens en foutafhandeling.
- `AuthContext.jsx`: houdt de aanmeldstatus en rollen van de huidige gebruiker bij.
- `vite.config.js`: configureert React en de lokale API-proxy.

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

De bestaande migraties omvatten onder andere:

1. `InitialCreate`: maakt de tabellen voor projecten en blogposts aan.
2. `AddIdentityAndRoles`: voegt de tabellen voor ASP.NET Core Identity toe.

Onder andere de volgende tabellen worden gebruikt:

- `Projects`
- `BlogPosts`
- `AspNetUsers`
- `AspNetRoles`
- `AspNetUserRoles`

Bestaande migraties hoeven niet opnieuw met `dotnet ef migrations add` te worden aangemaakt.

## Backend starten

Open een terminal in de hoofdmap van de repository:

```powershell
cd PortfolioApi
dotnet run
```

De terminal toont het adres waarop de API draait.

Tijdens mijn lokale ontwikkeling gebruikte ik:

http://localhost:5156/swagger

Swagger UI is beschikbaar in de Development-omgeving. Controleer het adres in de terminal. Als de HTTP-poort afwijkt van 5156, pas dan ook het doeladres in `frontend/vite.config.js` aan zodat de proxy naar de juiste API verwijst.

## React-frontend starten

Laat de backend draaien. Open een tweede terminal in de hoofdmap van de repository en voer uit:

```powershell
cd frontend
npm ci
npm run dev
```

Open het adres dat Vite in de terminal toont (normaal `http://localhost:5173`). De backend en frontend moeten voor de lokale werking tegelijkertijd draaien.

## Lokale koppeling tussen React, API en database

De frontend gebruikt relatieve API-paden, bijvoorbeeld `/api/projects`. In `frontend/vite.config.js` is de Vite-proxy als volgt ingesteld:

```javascript
server: {
    proxy: {
        "/api": {
            target: "http://localhost:5156",
            changeOrigin: true
        }
    }
}
```

Vite stuurt verzoeken die beginnen met `/api` door naar de backend op poort 5156. Vanuit de browser verlopen de frontend en de API-verzoeken hierdoor via dezelfde origin. Voor deze lokale koppeling is geen afzonderlijke cross-origin-aanroep vanuit de browser nodig.

De ASP.NET Core API verwerkt de HTTP-verzoeken en gebruikt de servicelaag en EF Core om gegevens op te halen uit of op te slaan in SQL Server LocalDB (`PortfolioDb`). De frontend verwerkt de JSON-responses en werkt de interface bij.

De Vite-proxy is een voorziening voor de ontwikkelomgeving en is geen productieconfiguratie.

## Authenticatie en gebruikersbeheer

De bestaande ASP.NET Core Identity-configuratie uit opdracht 4 wordt in opdracht 5 gebruikt voor registratie, aanmelden, afmelden en het ophalen van de huidige gebruiker.

De eigen authenticatieroutes zijn:

| Methode | Endpoint | Functie |
|---|---|---|
| POST | `/api/Auth/register` | Nieuwe gebruiker registreren |
| POST | `/api/Auth/login` | Gebruiker aanmelden |
| GET | `/api/Auth/me` | E-mailadres en rollen van de aangemelde gebruiker ophalen |
| POST | `/api/Auth/logout` | Gebruiker afmelden |

### Registratie

Bij registratie gebruikt de controller `UserManager<IdentityUser>`.

Een nieuw account krijgt automatisch de rol `Gast`.

Via publieke registratie kan een gebruiker zichzelf geen `Editor`- of `Admin`-rol geven.

### Login

De loginroute controleert de gegevens via `SignInManager<IdentityUser>`.

Bij een succesvolle login ontvangt de browser een authenticatiecookie.

Deze cookie wordt gebruikt om de aangemelde gebruiker bij volgende verzoeken te herkennen.

In React gebruikt `authApi.js` de centrale `apiClient.js`, waarin `credentials: "include"` is ingesteld. De browser beheert de authenticatiecookie; de frontend leest de cookie niet zelf uit.

Na een rolwijziging moet de gebruiker opnieuw inloggen om de bijgewerkte rollen in de authenticatiecookie te krijgen.

### Huidige gebruiker en uitloggen

`AuthContext.jsx` vraagt bij het starten van React via `/api/auth/me` de huidige gebruiker en rollen op. Hierdoor kan de aanmeldstatus na het verversen van de pagina worden hersteld zolang de authenticatiecookie geldig is. Bij een 401 wordt de gebruiker als niet aangemeld behandeld.

Bij uitloggen wordt `/api/auth/logout` aangeroepen. Na een geslaagde afmelding wordt de gebruikersstate in React leeggemaakt.

De frontend gebruikt de rollen om beheerknoppen en beheerformulieren alleen aan Editor en Admin te tonen. De backend blijft zelf verantwoordelijk voor het controleren van de rechten bij iedere schrijfactie.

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

Bij een beveiligde CRUD-route krijgt een niet-aangemelde gebruiker `401 Unauthorized` en een aangemelde gebruiker zonder Editor- of Admin-rol `403 Forbidden`. De frontend toont begrijpelijke meldingen voor deze statussen. Gebruik bij het testen van schrijfroutes ook een geldig CSRF-token waar dat vereist is.

## Lokale Editor- en Admin-testgebruikers

Voor deze opdracht worden Editor- en Admin-rollen uitsluitend lokaal toegekend.

**Stap 1:** Start de API zodat de rollen Gast, Editor en Admin beschikbaar zijn.

**Stap 2:** Start de React-frontend en registreer drie lokale testgebruikers via het registratieformulier, elk met een zelfgekozen testwachtwoord:

- `gast.test@example.com`
- `editor.test@example.com`
- `admin.test@example.com`

Alle drie krijgen automatisch de rol Gast. Als de accounts al bestaan, hoef je ze niet opnieuw te registreren.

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

Het script kent de extra rollen toe zonder dubbele koppelingen te maken. De Gast-rol blijft bestaan als die al aanwezig is. Dit verhindert de CRUD-rechten van Editor of Admin niet. De gebruiker `gast.test@example.com` behoudt alleen de Gast-rol.

**Stap 5:** Controleer de rollen:

```sql
SELECT u.Email, r.Name AS RoleName
FROM dbo.AspNetUsers u
JOIN dbo.AspNetUserRoles ur ON u.Id = ur.UserId
JOIN dbo.AspNetRoles r ON ur.RoleId = r.Id;
```

Log daarna opnieuw in via de React-frontend met de testgebruikers om de bijgewerkte rollen te gebruiken. Controleer dat Gast geen beheerknoppen ziet en Editor en Admin wel.

Dit is uitsluitend een lokale testprocedure. Wachtwoorden en authenticatiecookies mogen niet in de repository worden opgeslagen.

## Cookies en CSRF-beveiliging

De API gebruikt ASP.NET Core Identity met een authenticatiecookie (`Portfolio.Session`). In `Program.cs` is deze cookie ingesteld met `HttpOnly` en `SameSite=Lax`. Het Secure-beleid is `SameAsRequest` voor Development en Testing en `Always` voor de overige omgevingen.

De frontend verstuurt aanmeldgegevens via de loginroute en bewaart de aanmeldstatus in `AuthContext.jsx`. Wachtwoorden worden alleen tijdelijk verwerkt in de formulierstate. De authenticatiecookie wordt door de browser beheerd; de frontend gebruikt geen `localStorage` voor de authenticatie.

Voor CSRF-beveiliging gebruikt de API ASP.NET Core Antiforgery met de cookie `Portfolio.Antiforgery` en de header `X-CSRF-TOKEN`. De centrale `apiClient.js` haalt voor POST-, PUT- en DELETE-verzoeken een token op via `GET /api/security/csrf` en stuurt dit mee in de header. `AutoValidateAntiforgeryTokenAttribute` zorgt voor de controle bij onveilige HTTP-methoden op de controllers.

Een verzoek met een ontbrekend of ongeldig CSRF-token kan worden afgewezen met HTTP 400. Een CSRF-token vervangt de authenticatiecookie of de rolcontrole niet.

### Aandachtspunten voor een latere deployment

- Gebruik HTTPS en controleer dat de cookies in productie alleen via een beveiligde verbinding worden verstuurd (`Secure`), met behoud van `HttpOnly`.
- Controleer de cookie-instellingen, waaronder `SameSite`, in relatie tot de gekozen frontend- en API-origin. Bij verschillende origins moet ook de CORS-configuratie met credentials en expliciet toegestane origins worden gecontroleerd. Behoud bij voorkeur de same-origin-koppeling.
- Zorg dat de productieomgeving de API-routes en het CSRF-endpoint correct doorstuurt, inclusief cookies en de `X-CSRF-TOKEN`-header. Schakel CSRF-validatie niet uit.
- Bewaar wachtwoorden, sleutels en productiegeheimen niet in frontendcode, browseropslag of de repository.

Deze aandachtspunten beschrijven de vereisten voor een latere deployment; de lokale Vite-proxy is daarvoor niet voldoende.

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

Voor een onbekend ID wordt `404 Not Found` teruggegeven. De beveiligde schrijfroutes controleren de rol en het CSRF-token; de API valideert ook de invoer via DTO's. Ongeldige invoer kan een `400 Bad Request` opleveren.

## Functionaliteit React

- Publieke lijsten en detailpagina's voor projecten en blogposts.
- Laadmeldingen, meldingen bij lege lijsten, foutmeldingen en meldingen bij onbekende ID's.
- Toevoegen, wijzigen en verwijderen via formulieren en beheerknoppen voor Editor en Admin.
- Validatie van invoervelden, bevestiging bij verwijderen en gebruikersfeedback bij API-fouten.
- Registratie, login, herstel van de aanmeldstatus na verversen en logout.
- Labels bij invoervelden, toetsenbordnavigatie en zichtbare focus.

## Geautomatiseerd testen

Voor opdracht 4 is een apart xUnit-testproject gemaakt. In opdracht 5 moeten de bestaande backendtests blijven slagen.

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

### Resultaat backendtests

```text
Test summary: total: 12, failed: 0, succeeded: 12, skipped: 0, duration: 7.0s
Build succeeded in 11.4s
```

Alle bestaande backendtests slagen na de implementatie
van opdracht 5.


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


De tests gebruiken de structuur Arrange, Act en Assert.

### Actuele testuitvoer (opdracht 5)

```text
[Plak hier de werkelijke uitvoer van dotnet test PortfolioSolution.slnx.]
```

## Frontend-build controleren

Open een terminal in de map `frontend` en voer uit:

```powershell
npm run build
```

Vite maakt bij een geslaagde build de productieversie van de frontend in `dist`. Deze opdracht controleert of de frontend kan worden gebouwd; het is geen vervanging voor de functionele tests in de browser.

### Resultaat frontend-build

```text
vite v8.4.1 building client environment for production...
✓ 118 modules transformed.
✓ built in 432ms
```

De React-productiebuild is succesvol uitgevoerd.
De productiebestanden zijn gegenereerd in de map `dist/`.

### Actuele build-uitvoer (opdracht 5)

```text
[Plak hier de werkelijke uitvoer van npm run build.]
```

## Gebruikte architectuur

De backend gebruikt ASP.NET Core Web API met Controllers en een meerlagenarchitectuur. De React-frontend communiceert via de centrale API-client met deze backend.

De belangrijkste lagen zijn:

1. **Controllers:** ontvangen HTTP-verzoeken, controleren waar nodig de toegang en bepalen de HTTP-response.
2. **Services:** verwerken CRUD-bewerkingen en DTO-mapping.
3. **Data:** bevat de EF Core-databasetoegang en de Identity-configuratie.

### Voorbeeld GET: projecten ophalen

1. `ProjectListPage.jsx` roept `getProjects()` in `projectsApi.js` aan.
2. `apiClient.js` verstuurt het GET-verzoek via de Vite-proxy naar `/api/projects`.
3. `ProjectsController` roept `ProjectService.GetAllAsync()` aan. De GET-route is publiek toegankelijk.
4. EF Core haalt via `AppDbContext` de projecten op uit SQL Server. De service gebruikt `AsNoTracking()` en zet de gegevens om naar `ProjectReadDto`.
5. De controller retourneert HTTP 200 met JSON. React bewaart de gegevens in state en toont de projecten.

### Voorbeeld POST: project toevoegen

1. De gebruiker vult `ProjectForm.jsx` in. Het formulier geeft de invoer door aan `handleCreate()` in `ProjectListPage.jsx`.
2. `createProject()` in `projectsApi.js` gebruikt `apiClient.js`. Deze haalt een CSRF-token op en stuurt het POST-verzoek met JSON, de authenticatiecookie en de CSRF-header via de Vite-proxy naar `/api/projects`.
3. De authenticatiemiddleware herkent de gebruiker via Identity. De API controleert of de gebruiker de rol Editor of Admin heeft, en valideert het CSRF-token en de DTO-invoer.
4. `ProjectsController` roept `ProjectService.CreateAsync()` aan. De service maakt een `Project` aan en gebruikt `_context.Projects.Add(project)` en `SaveChangesAsync()` om het project in SQL Server op te slaan.
5. De API retourneert HTTP 201 Created met de gegevens van het nieuwe project. React haalt de bijgewerkte projectenlijst opnieuw op.

De applicatie is monolithisch, omdat de controllers, services en datalaag samen in één ASP.NET Core Web API-project draaien.

## Gebruikte bronnen

- Microsoft Learn — ASP.NET Core Identity: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity
- Microsoft Learn — Identity Authentication for Web APIs: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-api-authorization
- Microsoft Learn — Role-Based Authorization: https://learn.microsoft.com/en-us/aspnet/core/security/authorization/roles
- Microsoft Learn — Integration Tests in ASP.NET Core: https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests
- Microsoft Learn — Testing with xUnit: https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-csharp-with-xunit
- Les 9 — React (WPFW, De Haagse Hogeschool).
- Les 10 — React: formulieren, CRUD en aanmelden (WPFW, De Haagse Hogeschool).
- Les 11 en 12 — Docker, GitHub Actions en Azure (WPFW, De Haagse Hogeschool), cookie- en CSRF-beveiliging.
- React — Learn: https://react.dev/learn
- Vite — Server options, server.proxy: https://vite.dev/config/server-options.html#server-proxy
- MDN — Using the Fetch API: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
- Microsoft Learn — Prevent Cross-Site Request Forgery (XSRF/CSRF) attacks: https://learn.microsoft.com/en-us/aspnet/core/security/anti-request-forgery

Deze bronnen dienen als technische referentie voor de backend, React, de lokale API-koppeling en de beveiliging.
