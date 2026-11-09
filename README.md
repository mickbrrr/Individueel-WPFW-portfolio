# Portfolio API

## Technische informatie

- **Framework:** .NET 10
- **API-stijl:** ASP.NET Core Web API met Controllers
- **Architectuur:** Monolith met Controllers, Services en Data
- **Database:** SQL Server LocalDB
- **ORM:** Entity Framework Core
- **API-documentatie:** Swagger UI (Swashbuckle.AspNetCore)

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

- **Controllers:** verwerken HTTP-verzoeken en geven HTTP-responses terug.
- **Services:** bevatten de CRUD-bewerkingen, databasebewerkingen via EF Core en DTO-mapping.
- **Data:** bevat `AppDbContext` voor de datatoegang.
- **Models:** bevat de database-entiteiten `Project` en `BlogPost`.
- **DTOs:** bevat de invoer- en uitvoerobjecten voor de API.
- **Migrations:** bevat de EF Core-migraties voor het databaseschema.

Door deze structuur zijn de verantwoordelijkheden duidelijk verdeeld.

## Database configureren

De applicatie gebruikt SQL Server LocalDB met de instantie `MSSQLLocalDB` en de database `PortfolioDb`.

De connection string staat in `PortfolioApi/appsettings.json`.

Voor een lokale Windows-installatie wordt de volgende configuratie gebruikt:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=PortfolioDb;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

In `Program.cs` wordt de connection string opgehaald met `GetConnectionString("DefaultConnection")`. EF Core gebruikt vervolgens `UseSqlServer()` om de databaseverbinding te configureren.

## Database aanmaken

De database wordt aangemaakt met Entity Framework Core-migraties.

Tijdens de ontwikkeling heb ik de eerste migratie aangemaakt met:

```powershell
dotnet ef migrations add InitialCreate
```

Deze migratie is opgenomen in de map `Migrations`.

Om de bestaande migraties toe te passen, open je een terminal in de map `PortfolioApi` en voer je uit:

```powershell
dotnet ef database update
```

Hiermee wordt de database bijgewerkt en worden de tabellen `Projects` en `BlogPosts` aangemaakt als deze nog niet bestaan.

Als de migratie al in de repository aanwezig is, hoef je `InitialCreate` niet opnieuw aan te maken.

## Applicatie starten

Open een terminal in de hoofdmap van de repository.

Ga naar de API-map:

```powershell
cd PortfolioApi
```

Start de applicatie:

```powershell
dotnet run
```

De terminal toont het adres waarop de applicatie draait.

Open Swagger UI door `/swagger` achter dat adres te plaatsen.

Tijdens mijn lokale tests gebruikte ik:

http://localhost:5156/swagger

Het poortnummer kan op een andere computer verschillen. Swagger UI is in deze applicatie beschikbaar wanneer de applicatie in de Development-omgeving draait.

## API-endpoints

De API ondersteunt vijf CRUD-endpoints voor projecten en vijf voor blogposts.

### Projecten

| HTTP-methode | Endpoint | Functie |
|---|---|---|
| GET | `/api/projects` | Alle projecten ophalen |
| GET | `/api/projects/{id}` | Eén project ophalen |
| POST | `/api/projects` | Nieuw project aanmaken |
| PUT | `/api/projects/{id}` | Project wijzigen |
| DELETE | `/api/projects/{id}` | Project verwijderen |

### Blogposts

| HTTP-methode | Endpoint | Functie |
|---|---|---|
| GET | `/api/blogposts` | Alle blogposts ophalen |
| GET | `/api/blogposts/{id}` | Eén blogpost ophalen |
| POST | `/api/blogposts` | Nieuwe blogpost aanmaken |
| PUT | `/api/blogposts/{id}` | Blogpost wijzigen |
| DELETE | `/api/blogposts/{id}` | Blogpost verwijderen |

Bij het opvragen, wijzigen of verwijderen van een niet-bestaand item wordt `404 Not Found` teruggegeven.

## Gebruikte architectuur

Voor deze opdracht heb ik gekozen voor ASP.NET Core Web API met Controllers en een meerlagenarchitectuur.

De applicatie bestaat uit drie belangrijke lagen:

1. **Controllers:** ontvangen HTTP-verzoeken en bepalen welke HTTP-responses worden teruggestuurd.
2. **Services:** voeren de CRUD-bewerkingen uit en zetten gegevens om tussen DTO's en entiteiten.
3. **Data:** gebruikt `AppDbContext` en Entity Framework Core om gegevens in SQL Server op te halen en op te slaan.

Bijvoorbeeld: wanneer een gebruiker `GET /api/projects` uitvoert, ontvangt `ProjectsController` het verzoek. Deze controller roept `ProjectService.GetAllAsync()` aan. De service haalt de gegevens via `AppDbContext` op en zet deze om naar `ProjectReadDto`-objecten. De controller retourneert vervolgens de gegevens als JSON.

Voor blogposts wordt dezelfde structuur gebruikt.

Mijn PortfolioApi is een **monolithische applicatie**, omdat de controllers, services en datalaag samen in één ASP.NET Core Web API-project draaien.

Deze aanpak past bij mijn portfoliosite omdat de applicatie relatief klein is en vooral projecten en blogposts beheert. Hierdoor blijft het ontwikkelen, testen en onderhouden overzichtelijk.