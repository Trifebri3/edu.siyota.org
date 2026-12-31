import React from 'react';
import { Link } from '@inertiajs/react';

export function ButtonPrimary({ children, href, onClick, type = 'button', disabled = false, className = '' }) {
    const base =
        'inline-flex h-[44px] items-center justify-center gap-2 rounded-[12px] bg-[#117b63] px-5 text-[14px] font-bold text-white transition hover:bg-[#0e6652] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50';

    if (href) {
        return (
            <Link href={href} className={`${base} ${className}`}>
                {children}
            </Link>
        );
    }

    return (
        <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${className}`}>
            {children}
        </button>
    );
}

export function ButtonSecondary({ children, href, onClick, type = 'button', disabled = false, className = '' }) {
    const base =
        'inline-flex h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#dce6df] bg-white px-5 text-[14px] font-bold text-[#117b63] transition hover:border-[#117b63] hover:bg-[#f4f7f4] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50';

    if (href) {
        return (
            <Link href={href} className={`${base} ${className}`}>
                {children}
            </Link>
        );
    }

    return (
        <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${className}`}>
            {children}
        </button>
    );
}

const chipVariants = {
    mint: 'bg-[#e2f4e9] text-[#117b63]',
    lime: 'bg-[#d8f68b] text-[#123f37]',
    amber: 'bg-[#fdf1d6] text-[#946200]',
    rose: 'bg-[#fde8e8] text-[#b42318]',
    sky: 'bg-[#e4f0ff] text-[#1d5bbf]',
    slate: 'bg-[#eef2f0] text-[#647972]',
};

export function ChipStatus({ children, variant = 'mint', className = '' }) {
    const tone = chipVariants[variant] || chipVariants.mint;
    return (
        <span className={`inline-flex h-[28px] items-center justify-center rounded-[12px] px-3 text-[11px] font-bold tracking-wide ${tone} ${className}`}>
            {children}
        </span>
    );
}

export function CardMetric({ label, value, note, className = '' }) {
    return (
        <div className={`flex flex-col gap-1.5 rounded-[16px] border border-[#dce6df] bg-white px-[18px] py-4 ${className}`}>
            <span className="text-[13px] font-medium text-[#647972]">{label}</span>
            <span className="text-[28px] font-extrabold leading-none text-[#142d29]">{value}</span>
            <span className="text-[12px] font-semibold text-[#117b63]">{note}</span>
        </div>
    );
}

export function EmptyState({ icon: Icon, title, description, actionLabel, actionHref, onAction }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-[18px] border border-dashed border-[#dce6df] bg-white p-8 text-center">
            {Icon && (
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e2f4e9] text-[#117b63]">
                    <Icon className="h-6 w-6" />
                </div>
            )}
            <p className="text-[15px] font-bold text-[#142d29]">{title}</p>
            {description && <p className="mt-1 max-w-md text-[13px] text-[#647972]">{description}</p>}
            {(actionLabel && (actionHref || onAction)) && (
                <div className="mt-4">
                    <ButtonPrimary href={actionHref} onClick={onAction}>
                        {actionLabel}
                    </ButtonPrimary>
                </div>
            )}
        </div>
    );
}

export function SkeletonCard() {
    return (
        <div className="animate-pulse space-y-3 rounded-[16px] border border-[#dce6df] bg-white p-5">
            <div className="h-4 w-1/3 rounded bg-[#e2f4e9]" />
            <div className="h-6 w-2/3 rounded bg-[#eef2f0]" />
            <div className="h-3 w-1/2 rounded bg-[#eef2f0]" />
        </div>
    );
}

export function ResilienceBadge({ size = 80 }) {
    return (
        <div className="relative shrink-0" style={{ width: size, height: size }}>
            <img src="/images/edu/badge-shield.svg" alt="Shield" className="absolute inset-0 h-full w-full" />
            <img src="/images/edu/badge-sun.svg" alt="Sun" className="absolute left-[22%] top-[18%] h-[28%] w-[28%]" />
            <img src="/images/edu/badge-mountains.svg" alt="Mountains" className="absolute left-[14%] top-[34%] h-[34%] w-[72%]" />
            <img src="/images/edu/badge-trail.svg" alt="Trail" className="absolute bottom-[16%] left-[24%] h-[22%] w-[52%]" />
            <img src="/images/edu/badge-star.svg" alt="Star" className="absolute right-[18%] top-[14%] h-[20%] w-[20%]" />
        </div>
    );
}
