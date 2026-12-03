<?php
// Theme Setup
function mounika_theme_setup() {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('woocommerce');
    add_theme_support('wc-product-gallery-zoom');
    add_theme_support('wc-product-gallery-lightbox');
    add_theme_support('wc-product-gallery-slider');
    
    // Register Nav Menu
    register_nav_menus(array(
        'primary' => __('Primary Menu', 'mounika-handlooms'),
    ));
}
add_action('after_setup_theme', 'mounika_theme_setup');

// Enqueue Scripts and Styles
function mounika_enqueue_scripts() {
    wp_enqueue_style('mounika-main-style', get_template_directory_uri() . '/assets/css/main.css', array(), '1.0');
    wp_enqueue_script('mounika-main-js', get_template_directory_uri() . '/assets/js/main.js', array('jquery'), '1.0', true);
}
add_action('wp_enqueue_scripts', 'mounika_enqueue_scripts');

// Force Guest Checkout (Disable Account Creation Requirement)
add_filter('woocommerce_checkout_registration_required', '__return_false');
add_filter('woocommerce_checkout_registration_enabled', '__return_false');

// Disable Cash on Delivery (Extra safety measure)
add_filter('woocommerce_available_payment_gateways', 'mounika_disable_cod');
function mounika_disable_cod($available_gateways) {
    if (isset($available_gateways['cod'])) {
        unset($available_gateways['cod']);
    }
    return $available_gateways;
}

// Change "Add to Cart" to "Buy Now" on single product pages (Optional)
add_filter('woocommerce_product_single_add_to_cart_text', 'mounika_buy_now_text');
function mounika_buy_now_text() {
    return __('Buy Now', 'woocommerce');
}
