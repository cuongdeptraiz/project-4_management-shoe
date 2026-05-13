'use client';

import * as React from 'react';
import { ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/utils/utils';

// ─── Types ────────────────────────────────────────────────────────────────────
export type ChartConfig = {
    [k: string]: {
        label?: React.ReactNode;
        color?: string;
    };
};

type ChartContextProps = {
    config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
    const context = React.useContext(ChartContext);
    if (!context) throw new Error('useChart must be used within a <ChartContainer />');
    return context;
}

// ─── ChartContainer ───────────────────────────────────────────────────────────
const ChartContainer = React.forwardRef<
    HTMLDivElement,
    React.ComponentProps<'div'> & {
        config: ChartConfig;
        children: React.ComponentProps<typeof ResponsiveContainer>['children'];
    }
>(({ id, className, children, config, ...props }, ref) => {
    const uniqueId = React.useId();
    const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`;

    return (
        <ChartContext.Provider value={{ config }}>
            <div
                data-chart={chartId}
                ref={ref}
                className={cn('flex aspect-video justify-center text-xs', className)}
                {...props}
            >
                <ChartStyle id={chartId} config={config} />
                <ResponsiveContainer width="100%" height="100%">
                    {children}
                </ResponsiveContainer>
            </div>
        </ChartContext.Provider>
    );
});
ChartContainer.displayName = 'ChartContainer';

// Inject CSS variables per chart
const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
    const colorConfig = Object.entries(config).filter(([, cfg]) => cfg.color);
    if (!colorConfig.length) return null;

    return (
        <style
            dangerouslySetInnerHTML={{
                __html: Object.entries(config)
                    .filter(([, cfg]) => cfg.color)
                    .map(([key, cfg]) => `[data-chart="${id}"] { --color-${key}: ${cfg.color}; }`)
                    .join('\n'),
            }}
        />
    );
};

// ─── ChartTooltip ─────────────────────────────────────────────────────────────
const ChartTooltip = Tooltip;

const ChartTooltipContent = React.forwardRef<
    HTMLDivElement,
    React.ComponentProps<'div'> & {
        active?: boolean;
        payload?: any[];
        label?: string;
        hideLabel?: boolean;
        indicator?: 'dot' | 'line' | 'dashed';
        formatter?: (value: any, name: string) => React.ReactNode;
    }
>(({ active, payload, className, hideLabel = false, label, indicator = 'dot', formatter }, ref) => {
    const { config } = useChart();

    if (!active || !payload?.length) return null;

    return (
        <div
            ref={ref}
            className={cn(
                'grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl',
                className
            )}
        >
            {!hideLabel && label && (
                <p className="font-medium text-foreground">{label}</p>
            )}
            <div className="grid gap-1.5">
                {payload.map((item: any) => {
                    const key = item.dataKey as string;
                    const cfg = config[key];
                    const displayLabel = cfg?.label ?? item.name;
                    const color = cfg?.color ?? item.fill ?? item.stroke;

                    return (
                        <div
                            key={key}
                            className="flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground"
                        >
                            {indicator === 'dot' && (
                                <div
                                    className="shrink-0 rounded-[2px] border-[--color-border] bg-[--color-bg] mt-0.5 h-2.5 w-2.5"
                                    style={
                                        {
                                            '--color-bg': color,
                                            '--color-border': color,
                                        } as React.CSSProperties
                                    }
                                />
                            )}
                            <div className="flex flex-1 justify-between leading-none">
                                <span className="text-muted-foreground">{displayLabel}</span>
                                <span className="font-mono font-medium tabular-nums text-foreground">
                                    {formatter ? formatter(item.value, key) : item.value?.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
ChartTooltipContent.displayName = 'ChartTooltipContent';

// ─── ChartLegend ──────────────────────────────────────────────────────────────
const ChartLegend = React.forwardRef<
    HTMLDivElement,
    React.ComponentProps<'div'> & { payload?: any[] }
>(({ className, payload, ...props }, ref) => {
    const { config } = useChart();

    if (!payload?.length) return null;

    return (
        <div
            ref={ref}
            className={cn('flex items-center justify-center gap-4', className)}
            {...props}
        >
            {payload.map((item: any) => {
                const key = item.dataKey as string;
                const cfg = config[key];
                const color = cfg?.color ?? item.color;
                const label = cfg?.label ?? item.value;

                return (
                    <div key={key} className="flex items-center gap-1.5">
                        <div
                            className="h-2 w-2 shrink-0 rounded-[2px]"
                            style={{ backgroundColor: color }}
                        />
                        <span className="text-xs text-muted-foreground">{label}</span>
                    </div>
                );
            })}
        </div>
    );
});
ChartLegend.displayName = 'ChartLegend';

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend };
