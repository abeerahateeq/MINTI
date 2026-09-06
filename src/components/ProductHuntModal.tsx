import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink } from 'lucide-react';
import { ProductHuntBadge } from './ProductHuntBadge';
import { trackProductHuntClick } from '../lib/analytics';

interface ProductHuntModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProductHuntModal: React.FC<ProductHuntModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-vintage-lg relative"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#FF6154] text-[#FFFFFF] text-scale-xs font-bold flex items-center justify-center font-mono">
                P
              </span>
              <h3 className="font-serif-display font-bold text-scale-base text-[#0F172A]">
                MINTI is on Product Hunt!
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-md transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
            Support MINTI on Product Hunt! Check out our launch, leave feedback, and help scholars worldwide author ideas with critical thinking rigor.
          </p>

          <div className="flex justify-center py-2">
            <ProductHuntBadge placement="modal_embed" />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-scale-xs font-serif-body">
            <a
              href="https://www.producthunt.com/products/minti-2?embed=true&utm_source=embed&utm_medium=post_embed"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackProductHuntClick('modal_footer_link')}
              className="text-[#FF6154] hover:underline font-semibold flex items-center gap-1"
            >
              <span>Visit Product Hunt Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-[#0F172A] text-[#FFFFFF] font-semibold text-scale-xs hover:bg-[#1E293B] cursor-pointer"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
