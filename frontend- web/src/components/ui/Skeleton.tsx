"use client";

import React from 'react';
import { clsx } from 'clsx';

interface SkeletonProps {
    className?: string;
    variant?: 'rect' | 'circle' | 'text';
}

export function Skeleton({ className, variant = 'rect' }: SkeletonProps) {
    return (
        <div
            className={clsx(
                "animate-pulse bg-forest/10",
                variant === 'circle' ? "rounded-full" : "rounded-lg",
                variant === 'text' ? "h-4 w-full" : "",
                className
            )}
        />
    );
}
