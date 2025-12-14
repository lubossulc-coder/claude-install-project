import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-accent to-purple-500 bg-clip-text text-transparent">
          Hot or NOT
        </h1>
        <h2 className="text-2xl md:text-3xl font-semibold mb-4 text-text-primary">
          pro umění
        </h2>
        <p className="text-lg text-text-secondary mb-8">
          Porovnávejte slavné obrazy a hlasujte pro své oblíbené.
          Zjistěte, které umělecké dílo je nejpopulárnější!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/vote"
            className="px-8 py-4 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg text-lg transition-all duration-200 hover:scale-105 shadow-lg shadow-accent/20"
          >
            Začít hlasovat
          </Link>
          <Link
            to="/results"
            className="px-8 py-4 bg-bg-card hover:bg-border text-text-primary font-semibold rounded-lg text-lg transition-all duration-200 border border-border"
          >
            Zobrazit žebříček
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 max-w-md mx-auto">
          <div className="bg-bg-card rounded-lg p-4">
            <div className="text-2xl font-bold text-accent">40</div>
            <div className="text-sm text-text-secondary">obrazů</div>
          </div>
          <div className="bg-bg-card rounded-lg p-4">
            <div className="text-2xl font-bold text-accent">10</div>
            <div className="text-sm text-text-secondary">hlasování</div>
          </div>
          <div className="bg-bg-card rounded-lg p-4">
            <div className="text-2xl font-bold text-accent">Top 3</div>
            <div className="text-sm text-text-secondary">žebříček</div>
          </div>
        </div>
      </div>

      <footer className="absolute bottom-4 text-text-secondary text-sm">
        Obrazy z WikiArt
      </footer>
    </div>
  );
}

export default Home;
