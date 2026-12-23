import { Link } from 'react-router-dom';
import { Container, Section } from '@/components/layout';
import { Button, Card } from '@/components/common';

export default function About() {
  return (
    <>
      {/* Hero Section */}
      <Section background="cream-light" className="py-16 md:py-24">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-brown-dark mb-6">
              About Madhu वन            </h1>
            
<p className="text-xl text-brown-medium leading-relaxed">
  A Taste of Tradition, A Legacy of Sweetness.

  Some traditions are meant to be cherished, preserved and passed on.

  <br /><br />

  MADHU वन is a brand inspired by the rich cultural heritage of Mathura,
  a place where traditions, devotion and timeless Indian craftsmanship
  hold a special place.

  <br /><br />

  Our journey is rooted in a simple thought: to bring the traditional
  sweetness of Dhaga Mishri closer to today's generation while keeping
  its cultural essence alive.

  <br /><br />

  We believe that food is more than just taste. It carries memories,
  connects generations and tells stories of where we come from.

  <br /><br />

  At MADHU वन, every detail reflects our appreciation for tradition,
  simplicity and authenticity.
</p>

          </div>
        </Container>
      </Section>

      {/* Mission Section */}
      <Section background="white" className="py-16">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Image */}
            <div className="order-2 lg:order-1">
              <div className="aspect-[4/3] bg-cream-light rounded-2xl overflow-hidden shadow-xl">
                <div className="w-full h-full flex items-center justify-center text-brown-light">
                  <svg className="w-32 h-32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="order-1 lg:order-2">
              <div className="inline-block mb-4">
                <span className="text-gold font-semibold text-sm tracking-wide uppercase">
                  Our Mission
                </span>
              </div>
              <h2 className="text-4xl font-serif font-bold text-brown-dark mb-6">
                Keeping the Sweetness of Tradition Alive
              </h2>
              <p className="text-lg text-brown-medium leading-relaxed mb-6">
                At MADHU वन, our mission is to celebrate and preserve the traditional sweetness of India through Dhaga Mishri. Inspired by the rich cultural heritage of Mathura and Baldev, we aim to bring a cherished part of Indian food culture closer to modern homes.
              </p>
              <p className="text-lg text-brown-medium leading-relaxed">
                We believe traditions are more than just practices from the past; they are a connection to our roots, our memories and our generations. Through MADHU वन, we wish to keep this connection alive by sharing the beauty of traditional sweetness with the world.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* Why Choose Us Section */}
      <Section background="white" className="py-16">
        <Container>
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-serif font-bold text-brown-dark mb-4">
                Why Choose Madhu वन?
              </h2>
              <p className="text-lg text-brown-medium">
                We're more than just a Mishri brand—we're a movement to bring back healthy, 
                traditional sweetness.
              </p>
            </div>

            <div className="space-y-6">
              {/* Reason 1 */}
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">1</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    Inspired by Tradition
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    Our brand draws inspiration from the rich cultural heritage of Mathura and Baldev, bringing the beauty of traditional Indian sweetness into the present.
                  </p>
                </div>
              </div>

              {/* Reason 2 */}
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">2</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    Celebrating Traditional Dhaga Mishri
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    We bring you Dhaga Mishri, a traditional crystallised sugar known for its distinctive crystal formation and familiar sweetness, cherished in Indian households for generations.
                  </p>
                </div>
              </div>

              {/* Reason 3 */}
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">3</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    Rooted in Mathura's Heritage
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    Our identity is deeply inspired by the cultural and spiritual heritage of Mathura. Every element of MADHU वन reflects our respect for the traditions and stories of this special land.
                  </p>
                </div>
              </div>

              {/* Reason 4 */}
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">4</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    Quality with Care
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    We believe that every product deserves attention and care. From product selection to presentation, we value quality and thoughtful details at every step.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">5</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    A Tradition for Every Generation
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    We aim to bring traditional Indian flavours closer to modern homes, encouraging younger generations to discover and appreciate the sweetness of our cultural heritage.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">6</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    Honest and Thoughtful Approach
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    We believe in keeping things simple, communicating clearly and building customer relationships through honesty, transparency and trust.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gold">7</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-brown-dark mb-2">
                    More Than a Brand, A Heritage Connection
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    MADHU वन is our way of celebrating the traditions we cherish and sharing a part of Mathura's cultural identity with people who appreciate authentic Indian heritage.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* CTA Section */}
      <Section background="brown-dark" className="py-16">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-serif font-bold text-black mb-6">
              Ready to Experience Pure Tradition?
            </h2>
            <p className="text-xl text-black mb-8">
              Join thousands of happy customers who've made Madhu वन part of their 
              daily wellness routine.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop">
                <Button variant="primary" size="lg">
                  Shop Now
                </Button>
              </Link>
              <Link to="/story">
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-black text-black hover:text-brown-dark"
                >
                  Read Our Story
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
