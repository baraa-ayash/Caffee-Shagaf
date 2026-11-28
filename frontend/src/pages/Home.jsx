import {Link} from 'react-router-dom';

function Home() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>Welcome to Caffee Shagaf</h1>

        <p>
          Every Cup Has a Story, Every Moment Has a Taste.
        </p>

        <Link to="/menu" className="menu-button"> Explore Our Menu</Link>
      </div>
    </section>
  );
}

export default Home;