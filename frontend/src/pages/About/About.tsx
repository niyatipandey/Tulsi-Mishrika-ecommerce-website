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
              <br>

              MADHU वन is a brand inspired by the rich cultural heritage of Mathura, a place where traditions, devotion and timeless Indian craftsmanship hold a special place.
              </br>

              Our journey is rooted in a simple thought: to bring the traditional sweetness of Dhaga Mishri closer to today's generation while keeping its cultural essence alive.

              We believe that food is more than just taste. It carries memories, connects generations and tells stories of where we come from.
              <br> At MADHU वन, every detail reflects our appreciation for tradition, simplicity and authenticity. </br>

              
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
                Bringing Back the Goodness of Tradition
              </h2>
              <p className="text-lg text-brown-medium leading-relaxed mb-6">
                At Madhu वन, our mission is simple yet profound: to revive and preserve 
                the centuries-old tradition of making pure, natural crystal sugar while making 
                it accessible to modern households.
              </p>
              <p className="text-lg text-brown-medium leading-relaxed">
                We believe that in our rush towards convenience, we've lost touch with the 
                wisdom of our ancestors. Our Mishri brings back that connection—one sweet 
                crystal at a time.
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
                    Handcrafted with Care
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    Every batch is carefully monitored and crafted by skilled artisans who 
                    understand the delicate art of Mishri making. No machines, no shortcuts—just 
                    pure craftsmanship.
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
                    Health Benefits You Can Trust
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    Unlike refined white sugar, our Mishri retains natural minerals and has a 
                    lower glycemic index. It's known to aid digestion, soothe throats, and boost 
                    energy naturally.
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
                    Infused with Tulsi (Holy Basil)
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    Our signature Mishri is infused with Tulsi, a sacred herb known for its 
                    medicinal properties. This unique combination amplifies the health benefits 
                    while adding a subtle, pleasant aroma.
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
                    Direct from Source to You
                  </h3>
                  <p className="text-brown-medium leading-relaxed">
                    We work directly with sugarcane farmers and deliver straight to your doorstep. 
                    No middlemen means fresher product and fairer prices for everyone.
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
