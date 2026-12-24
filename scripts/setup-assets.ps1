# Copies the 7 AI-generated photorealistic fashion images into public/images/
$ErrorActionPreference = "Stop"
$art = "C:\Users\nauze\.gemini\antigravity\brain\56ddbb42-84ea-4ceb-b524-d2e2e4a5d265"
$dest = Join-Path $PSScriptRoot "..\public\images"
New-Item -ItemType Directory -Force -Path $dest | Out-Null

$files = @{
    "luxury_fashion_hero_banner_1797893806403.jpg"          = "hero-banner.jpg"
    "luxury_fashion_promo_banner_1797893805565.jpg"         = "promo-banner.jpg"
    "mens_black_hoodie_studio_1797893795436.jpg"            = "men-hoodie.jpg"
    "mens_formal_shirt_ivory_white_1797893800021.jpg"       = "men-shirt.jpg"
    "mens_selvedge_denim_jeans_1797893805871.jpg"           = "men-jeans.jpg"
    "womens_vintage_wide_leg_denim_jeans_1797893818727.jpg" = "women-jeans.jpg"
    "womens_gold_watch_1797893817956.jpg"                   = "women-watch.jpg"
}

foreach ($entry in $files.GetEnumerator()) {
    $src = Join-Path $art $entry.Key
    $out = Join-Path $dest $entry.Value
    if (Test-Path $src) {
        Copy-Item -LiteralPath $src -Destination $out -Force
        Write-Host "Copied $($entry.Value)"
    } else {
        Write-Warning "Missing source file: $src"
    }
}
Write-Host "Done! All generated photos are ready in public/images/."
