import { ScrollViewStyleReset } from 'expo-router/html'
import { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
    return (
        <html lang="pt-BR">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
                <link rel="manifest" href="/manifest.json" />
                <link rel="apple-touch-icon" href="/icon-192.png" />
                <meta name="theme-color" content="#000000" />
                <ScrollViewStyleReset />
            </head>
            <body>{ children }</body>
        </html>
    )
}