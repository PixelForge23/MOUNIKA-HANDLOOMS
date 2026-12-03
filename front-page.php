<?php get_header(); ?>

<!-- Hero Section -->
<section class="hero-section">
    <div class="hero-content">
        <h1>Timeless Sarees for a Modern You</h1>
        <p>Tradition Woven with Love. Discover authentic handmade sarees for your beautiful moments.</p>
        <a href="<?php echo esc_url(wc_get_page_permalink('shop')); ?>" class="btn-gold">Explore Collection</a>
    </div>
</section>

<!-- Features Section -->
<section class="features-section">
    <div class="feature-box">✓ Authentic Handloom</div>
    <div class="feature-box">✓ Secure Online Payments</div>
    <div class="feature-box">✓ Fast Shipping</div>
    <div class="feature-box">✓ Dedicated Support</div>
</section>

<!-- Featured Products Section -->
<section class="featured-products-section container">
    <h2 class="section-title">Bestselling Sarees</h2>
    <?php echo do_shortcode('[products limit="4" columns="4" visibility="featured"]'); ?>
</section>

<!-- Story Section -->
<section class="story-section">
    <div class="story-content">
        <h2>More Than Just a Saree</h2>
        <p>Mounika Handlooms is a celebration of heritage, craftsmanship, and the timeless beauty of Indian handlooms. We bring you authentic sarees, carefully curated for the modern woman.</p>
        <a href="/about" class="btn-outline">Read Our Story</a>
    </div>
</section>

<?php get_footer(); ?>
