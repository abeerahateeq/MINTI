import React from 'react';
import { trackProductHuntClick } from '../lib/analytics';

interface ProductHuntBadgeProps {
  className?: string;
  placement?: string;
}

/**
 * Official Product Hunt Embed Widget for MINTI Launch
 * Preserves the exact embed specification and styles provided by Product Hunt.
 */
export const ProductHuntBadge: React.FC<ProductHuntBadgeProps> = ({
  className = '',
  placement = 'landing_embed',
}) => {
  const handleClick = () => {
    trackProductHuntClick(placement);
  };

  return (
    <div
      id="product-hunt-embed-badge"
      className={className}
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        border: '1px solid rgb(224, 224, 224)',
        borderRadius: '12px',
        padding: '20px',
        maxWidth: '500px',
        background: 'rgb(255, 255, 255)',
        boxShadow: 'rgba(0, 0, 0, 0.05) 0px 2px 8px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <img
          alt="MINTI"
          src="https://ph-files.imgix.net/48ae274b-b29d-4107-b55c-7c64e0bf6c9e.jpeg?auto=compress,format&codec=mozjpeg&cs=strip&fit=crop&h=80&w=80"
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '8px',
            objectFit: 'cover',
            flexShrink: 0,
          }}
          referrerPolicy="no-referrer"
        />
        <div style={{ flex: '1 1 0%', minWidth: '0px' }}>
          <h3
            style={{
              margin: '0px',
              fontSize: '18px',
              fontWeight: 600,
              color: 'rgb(26, 26, 26)',
              lineHeight: 1.3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            MINTI
          </h3>
          <p
            style={{
              margin: '4px 0px 0px',
              fontSize: '14px',
              color: 'rgb(102, 102, 102)',
              lineHeight: 1.4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            Author your ideas. Interrogate every premise
          </p>
        </div>
      </div>
      <a
        href="https://www.producthunt.com/products/minti-2?embed=true&utm_source=embed&utm_medium=post_embed"
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          marginTop: '12px',
          padding: '8px 16px',
          background: 'rgb(255, 97, 84)',
          color: 'rgb(255, 255, 255)',
          textDecoration: 'none',
          borderRadius: '9999px',
          fontSize: '16px',
          fontWeight: 600,
          lineHeight: 1.5,
        }}
      >
        Check it out on Product Hunt →
      </a>
    </div>
  );
};
