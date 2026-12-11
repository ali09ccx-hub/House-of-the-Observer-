package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val EighthHouseColorScheme =
  darkColorScheme(
    primary = WarmAmber,
    onPrimary = WarmEspresso,
    secondary = SoftGold,
    onSecondary = WarmEspresso,
    background = WarmEspresso,
    onBackground = WarmCream,
    surface = CharcoalSurface,
    onSurface = WarmCream,
    error = TerracottaAlert,
  )

@Composable
fun MyApplicationTheme(
  content: @Composable () -> Unit,
) {
  MaterialTheme(
    colorScheme = EighthHouseColorScheme,
    typography = Typography,
    content = content,
  )
}
