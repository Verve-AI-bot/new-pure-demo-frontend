import React from 'react';

export const HeroBanner = () => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '2rem',
            backgroundColor: '#f9f9f9', // Light neutral background
            color: '#333333', // Subtle text color
            textAlign: 'center',
            borderRadius: '15px',
            boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.1)',
            maxWidth: '100%',
            overflow: 'hidden',
            margin: '0 auto',
        }}>
            <h1 style={{
                fontSize: '2.5rem',
                fontWeight: '500', // Modern, lighter font weight
                marginBottom: '1rem',
                letterSpacing: '0.5px', // Add subtle spacing for elegance
                wordWrap: 'break-word',
            }}>
                Embrace Minimalistic Skincare
            </h1>
            <p style={{
                fontSize: '1.2rem',
                color: '#555555',
                marginBottom: '2rem',
                maxWidth: '600px',
                lineHeight: '1.5',
            }}>
                Simplify your skincare routine with products designed to nourish, hydrate, and rejuvenate—naturally.
            </p>
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                justifyContent: 'center',
                marginBottom: '2rem',
            }}>
                {['Hydration Boost', 'Glow Serum', 'Daily Cleanser', 'Soothing Cream'].map((product, index) => (
                    <div
                        key={index}
                        style={{
                            padding: '1rem',
                            borderRadius: '10px',
                            backgroundColor: '#ffffff', // White background for clean look
                            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
                            minWidth: '140px',
                            textAlign: 'center',
                            border: '1px solid #e0e0e0', // Subtle border
                        }}
                    >
                        {product}
                    </div>
                ))}
            </div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-around',
                width: '100%',
                maxWidth: '600px',
            }}>
                {[
                    { value: '98%', label: 'Customer satisfaction' },
                    { value: '100%', label: 'Natural ingredients' },
                    { value: '30%', label: 'Fewer steps' },
                ].map((stat, index) => (
                    <div key={index} style={{ textAlign: 'center' }}>
                        <h2 style={{
                            fontSize: '2rem',
                            fontWeight: '500',
                            margin: 0,
                            color: '#333333',
                        }}>
                            {stat.value}
                        </h2>
                        <p style={{
                            fontSize: '1rem',
                            color: '#777777',
                            marginTop: '0.5rem',
                        }}>
                            {stat.label}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};
