const CountryList = ({ countries, showCountry }) => (
  <ul className="countrylist">
    {countries.map((country) => (
      <li key={country.cca3}>
        {country.name.common}{" "}
        <button onClick={() => showCountry(country.name.common)}>show</button>
      </li>
    ))}
  </ul>
);

export default CountryList;