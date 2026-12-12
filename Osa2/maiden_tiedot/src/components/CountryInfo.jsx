import Weather from "./Weather";

const CountryInfo = ({ country }) => (
  <div className="countryinfo">
    <h2>{country.name.common}</h2>
    <p>Capital: {country.capital?.join(", ")}</p>
    <p>Area: {country.area} km²</p>

    <h3>Languages</h3>
    <ul>
      {Object.values(country.languages || {}).map((language) => (
        <li key={language}>{language}</li>
      ))}
    </ul>

    <img
      src={country.flags.png}
      alt={country.flags.alt || `Flag of ${country.name.common}`}
      className="flag"
    />

    {country.capitalInfo?.latlng && (
      <Weather
        capital={country.capital[0]}
        coordinates={country.capitalInfo.latlng}
      />
    )}
  </div>
);

export default CountryInfo;
