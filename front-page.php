<?php get_header(); ?>

<!-- Hero Section (Using your custom image as a clickable banner) -->
<section class="hero-section-custom">
    <a href="<?php echo esc_url(wc_get_page_permalink('shop')); ?>">
        <img src="<?php echo get_template_directory_uri(); ?>/assets/images/hero-saree.jpg" alt="Timeless Elegance - Heritage Weaves. Modern Grace." class="full-width-banner">
    </a>
</section>

<!-- Features Bar -->
<section class="features-section">
    <div class="feature-box">🌍 Worldwide Shipping</div>
    <div class="feature-box">🏆 Authentic Handlooms</div>
    <div class="feature-box">🎧 Customer Support</div>
    <div class="feature-box">🛡️ Secure Payments</div>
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
        <p>Mounika Handlooms is a celebration of heritage, craftsmanship, and the timeless beauty of Indian handlooms. We bring you authentic sarees, carefully woven with love for the modern woman.</p>
        <a href="/about" class="btn-outline">Read Our Story</a>
    </div>
</section>

<?php get_footer(); ?>
