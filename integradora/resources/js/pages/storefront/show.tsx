
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

interface Category {
    id: string;
    name: string;
}

interface ProductImage {
    id: string;
    url: string;
    alt_text: string | null;
    is_primary: boolean;
    sort_order: number;
}

interface ProductVariant {
    id: string;
    name: string;
    price: number | string;
    is_available: boolean;
    sort_order: number;
}

interface Product {
    id: string;
    name: string;
    description: string | null;
    base_price: number | string;
    is_available: boolean;
    is_featured: boolean;
    category: Category | null;
    variants: ProductVariant[];
    images: ProductImage[];
}

interface Theme {
    theme: string;
    configuration: Record<string, string> | null;
    custom_css: string | null;
}

interface Restaurant {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    phone: string | null;
    email: string | null;
    currency: string;
    theme: Theme | null;
    categories: Category[];
    products: Product[];
}

interface Props {
    restaurant: Restaurant;
}

export default function Show({ restaurant }: Props) {
    const [selectedCategory, setSelectedCategory] = useState('all');

    const configuration = restaurant.theme?.configuration ?? {};

    const primaryColor = configuration.primary_color || '#ff6a2a';
    const backgroundColor = configuration.background_color || '#f6f1ea';
    const textColor = configuration.text_color || '#4b2e2a';
    const accentColor = configuration.accent_color || '#ffd0a3';

    const heroTitle =
        configuration.hero_title || `Bienvenido a ${restaurant.name}`;

    const heroSubtitle =
        configuration.hero_subtitle ||
        restaurant.description ||
        'Descubre nuestro menú y disfruta de nuestros productos.';

    const heroImage = configuration.hero_image_url || '';

    const buttonText = configuration.button_text || 'Ver menú';

    const currencyFormatter = useMemo(() => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: restaurant.currency || 'MXN',
        });
    }, [restaurant.currency]);

    const formatPrice = (price: number | string) => {
        return currencyFormatter.format(Number(price));
    };

    const products = useMemo(() => {
        return restaurant.products.filter(
            (product) => product.is_available,
        );
    }, [restaurant.products]);

    const filteredProducts = useMemo(() => {
        if (selectedCategory === 'all') {
            return products;
        }

        return products.filter(
            (product) => product.category?.id === selectedCategory,
        );
    }, [products, selectedCategory]);

    const featuredProducts = products.filter(
        (product) => product.is_featured,
    );

    const scrollToMenu = () => {
        document
            .getElementById('storefront-menu')
            ?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <>
            <Head title={`${restaurant.name} | Menú`} />

            <style>{`
                #spellloud-storefront {
                    --primary: ${primaryColor};
                    --background: ${backgroundColor};
                    --foreground: ${textColor};
                    --accent: ${accentColor};
                }

                ${restaurant.theme?.custom_css ?? ''}
            `}</style>

            <div
                id="spellloud-storefront"
                className="min-h-screen"
                style={{
                    backgroundColor,
                    color: textColor,
                }}
            >
                {/* ENCABEZADO */}

                <header className="storefront-header">
                    <a
                        href="#inicio"
                        className="storefront-logo"
                    >
                        {restaurant.name}
                    </a>

                    <nav className="storefront-nav">
                        <a href="#inicio">Inicio</a>
                        <a href="#storefront-menu">Menú</a>
                        <a href="#contacto">Contacto</a>
                    </nav>
                </header>

                {/* PORTADA */}

                <section
                    id="inicio"
                    className="storefront-hero"
                    style={
                        heroImage
                            ? {
                                  backgroundImage: `url("${heroImage}")`,
                              }
                            : {
                                  backgroundImage:
                                      'linear-gradient(120deg, #4b2e2a, #9b6045)',
                              }
                    }
                >
                    <div className="storefront-hero-content">
                        <h1>{heroTitle}</h1>

                        <p>{heroSubtitle}</p>

                        <button
                            type="button"
                            className="storefront-button"
                            onClick={scrollToMenu}
                        >
                            {buttonText}
                        </button>
                    </div>
                </section>

                {/* PRODUCTOS DESTACADOS */}

                {featuredProducts.length > 0 && (
                    <section className="storefront-section">
                        <h2 className="storefront-section-title">
                            Favoritos de la casa
                        </h2>

                        <p className="storefront-section-description">
                            Algunos de nuestros productos destacados.
                        </p>

                        <div className="storefront-products">
                            {featuredProducts.map((product) => {
                                const image =
                                    product.images.find(
                                        (item) => item.is_primary,
                                    ) ?? product.images[0];

                                return (
                                    <article
                                        key={product.id}
                                        className="storefront-product-card"
                                    >
                                        {image && (
                                            <img
                                                src={image.url}
                                                alt={
                                                    image.alt_text ||
                                                    product.name
                                                }
                                                className="storefront-product-image"
                                            />
                                        )}

                                        <div className="storefront-product-content">
                                            <h3 className="storefront-product-name">
                                                {product.name}
                                            </h3>

                                            {product.description && (
                                                <p className="storefront-product-description">
                                                    {product.description}
                                                </p>
                                            )}

                                            <span className="storefront-product-price">
                                                {formatPrice(product.base_price)}
                                            </span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* MENÚ */}

                <section
                    id="storefront-menu"
                    className="storefront-section"
                >
                    <h2 className="storefront-section-title">
                        Nuestro menú
                    </h2>

                    <p className="storefront-section-description">
                        Explora nuestros productos y encuentra tu favorito.
                    </p>

                    {/* FILTROS DE CATEGORÍAS */}

                    <div className="storefront-categories">
                        <button
                            type="button"
                            className={`storefront-category ${
                                selectedCategory === 'all' ? 'active' : ''
                            }`}
                            onClick={() => setSelectedCategory('all')}
                        >
                            Todos
                        </button>

                        {restaurant.categories.map((category) => (
                            <button
                                key={category.id}
                                type="button"
                                className={`storefront-category ${
                                    selectedCategory === category.id
                                        ? 'active'
                                        : ''
                                }`}
                                onClick={() =>
                                    setSelectedCategory(category.id)
                                }
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {/* PRODUCTOS */}

                    <div className="storefront-products mt-8">
                        {filteredProducts.map((product) => {
                            const image =
                                product.images.find(
                                    (item) => item.is_primary,
                                ) ?? product.images[0];

                            return (
                                <article
                                    key={product.id}
                                    className="storefront-product-card"
                                >
                                    {image ? (
                                        <img
                                            src={image.url}
                                            alt={
                                                image.alt_text ||
                                                product.name
                                            }
                                            className="storefront-product-image"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div
                                            className="storefront-product-image flex items-center justify-center"
                                        >
                                            <span className="text-4xl opacity-30">
                                                🍽️
                                            </span>
                                        </div>
                                    )}

                                    <div className="storefront-product-content">
                                        {product.is_featured && (
                                            <span className="mb-2 inline-block text-xs font-bold uppercase tracking-wider">
                                                Destacado
                                            </span>
                                        )}

                                        <h3 className="storefront-product-name">
                                            {product.name}
                                        </h3>

                                        {product.description && (
                                            <p className="storefront-product-description">
                                                {product.description}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between gap-3">
                                            <span className="storefront-product-price">
                                                {formatPrice(product.base_price)}
                                            </span>
                                        </div>

                                        {product.variants.length > 0 && (
                                            <div className="mt-4 border-t pt-3">
                                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide opacity-60">
                                                    Variantes disponibles
                                                </p>

                                                <div className="space-y-2">
                                                    {product.variants
                                                        .filter(
                                                            (variant) =>
                                                                variant.is_available,
                                                        )
                                                        .map((variant) => (
                                                            <div
                                                                key={variant.id}
                                                                className="flex justify-between gap-3 text-sm"
                                                            >
                                                                <span>
                                                                    {variant.name}
                                                                </span>

                                                                <span className="font-semibold">
                                                                    {formatPrice(
                                                                        variant.price,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {filteredProducts.length === 0 && (
                        <div className="py-16 text-center">
                            <p className="text-lg font-semibold">
                                No hay productos disponibles en esta categoría.
                            </p>

                            <p className="mt-2 text-sm opacity-70">
                                Prueba seleccionando otra categoría.
                            </p>
                        </div>
                    )}
                </section>

                {/* CONTACTO */}

                <footer
                    id="contacto"
                    className="storefront-footer"
                >
                    <h2 className="text-xl font-bold">
                        {restaurant.name}
                    </h2>

                    {restaurant.description && (
                        <p>{restaurant.description}</p>
                    )}

                    {restaurant.phone && (
                        <p>
                            Teléfono: {restaurant.phone}
                        </p>
                    )}

                    {restaurant.email && (
                        <p>
                            Correo: {restaurant.email}
                        </p>
                    )}

                    <p className="mt-6">
                        © {new Date().getFullYear()} {restaurant.name}
                    </p>

                    <p>
                        Sitio desarrollado con Spellloud
                    </p>
                </footer>
            </div>
        </>
    );
}
