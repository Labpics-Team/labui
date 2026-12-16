// Generated from packages/tokens/src/components.json. Do not edit.
package pics.lab.ui

internal data class LabFileUploadMetrics(val height: Float, val paddingY: Float, val radius: Float)
internal data class LabCalendarMetrics(val width: Float, val padding: Float, val headerHeight: Float, val top: Float, val control: Float, val controlRadius: Float, val cellRadius: Float, val fontSize: Float, val lineHeight: Float, val weekdayFontSize: Float, val weekdayLineHeight: Float, val titleFontSize: Float, val titleLineHeight: Float, val titleFontWeight: Float, val titleLetterSpacing: Float)
internal data class LabDataTableMetrics(val height: Float)
internal data class LabButtonMetrics(val height: Float, val radius: Float, val paddingX: Float, val paddingY: Float, val icon: Float, val fontSize: Float, val lineHeight: Float, val letterSpacing: Float, val descriptionFontWeight: Float, val descriptionLetterSpacing: Float, val descriptionAccentPlainOpacity: Float)
internal data class LabInputMetrics(val height: Float, val radius: Float, val paddingX: Float, val paddingY: Float, val contentHeight: Float, val fontSize: Float, val lineHeight: Float, val fontWeight: Float, val letterSpacing: Float)
internal data class LabSwitchMetrics(val trackWidth: Float, val trackHeight: Float, val controlHeight: Float, val labelGap: Float, val fontSize: Float, val lineHeight: Float, val letterSpacing: Float, val fontWeight: Float)
internal data class LabSelectionMetrics(val controlSize: Float, val controlHeight: Float, val labelGap: Float, val fontSize: Float, val lineHeight: Float, val fontWeight: Float, val letterSpacing: Float, val checkboxRadius: Float, val glyphSize: Float, val mixedHeight: Float, val mixedY: Float, val radioStroke: Float, val radioFocusStroke: Float, val tinyDot: Float)
internal data class LabKbdMetrics(val height: Float, val radius: Float, val paddingX: Float, val paddingY: Float, val fontSize: Float, val lineHeight: Float, val bottomStrokeWidth: Float)
internal data class LabLoaderMetrics(val diameter: Float)
internal data class LabProgressMetrics(val thickness: Float, val circularDiameter: Float, val circularStroke: Float)
internal data class LabChipMetrics(val height: Float, val radius: Float, val paddingX: Float, val paddingY: Float, val gap: Float, val fontSize: Float, val lineHeight: Float, val fontWeight: Float, val letterSpacing: Float, val leadingSize: Float, val closeSize: Float, val baseline: Float)
internal data class LabTabsMetrics(val height: Float, val radius: Float, val padding: Float, val gap: Float, val fontSize: Float, val lineHeight: Float, val fontWeight: Float, val letterSpacing: Float, val iconSize: Float, val iconOnlySize: Float, val baseline: Float)
internal data class LabBreadcrumbMetrics(val fontSize: Float, val lineHeight: Float, val multilineLineHeight: Float, val icon: Float, val gap: Float)
internal data class LabAccordionMetrics(val padding: Float, val radius: Float, val gap: Float, val contentGap: Float, val fontSize: Float, val lineHeight: Float, val iconSize: Float)
internal data class LabSelectMetrics(val height: Float, val radius: Float, val paddingStart: Float, val paddingEnd: Float, val paddingY: Float, val gap: Float, val leadingSize: Float, val fontSize: Float, val lineHeight: Float, val fontWeight: Float, val letterSpacing: Float)
internal data class LabAvatarMetrics(val diameter: Float, val fontSize: Float, val lineHeight: Float, val statusSize: Float, val statusGap: Float)
internal data class LabTooltipMetrics(val padding: Float, val fontSize: Float, val lineHeight: Float, val maxWidth: Float)
internal data class LabAlertDialogMetrics(val width: Float, val padding: Float, val sectionGap: Float)

public enum class LabChartsColor(internal val role: String) { Blue("chart-series-blue"), Orange("chart-series-orange"), Indigo("chart-series-indigo"), Purple("chart-series-purple"), Pink("chart-series-pink"), Green("chart-series-green"), Teal("chart-series-teal"), Mint("chart-series-mint"), Red("chart-series-red") }

public enum class LabBadgeColor(internal val role: String) { Neutral("neutral"), Gray("gray"), Blue("blue"), Red("red"), Orange("orange"), Green("green"), Yellow("yellow"), Teal("teal"), Mint("mint"), Indigo("indigo"), Purple("purple"), Pink("pink"), StaticDark("static-dark"), StaticLight("static-light"), Brand("brand") }

public enum class LabAvatarColor(internal val role: String) { Red("avatar-fill-red"), Orange("avatar-fill-orange"), Yellow("avatar-fill-yellow"), Green("avatar-fill-green"), Teal("avatar-fill-teal"), Mint("avatar-fill-mint"), Blue("avatar-fill-blue"), Indigo("avatar-fill-indigo"), Purple("avatar-fill-purple"), Pink("avatar-fill-pink") }

public enum class LabAvatarStatus(internal val role: String?, internal val label: String) { None(null, ""), Online("label-info-primary", "В сети"), Offline("label-quaternary", "Не в сети"), Away("label-warning-primary", "Нет на месте"), Dnd("label-danger-primary", "Не беспокоить") }

public enum class LabChatBubbleColor(internal val role: String, internal val labelRole: String) { Orange("chat-accent-orange", "chat-label-orange"), Blue("chat-accent-blue", "chat-label-blue"), Mint("chat-accent-mint", "chat-label-mint"), Green("chat-accent-green", "chat-label-green"), Indigo("chat-accent-indigo", "chat-label-indigo"), Purple("chat-accent-purple", "chat-label-purple"), Pink("chat-accent-pink", "chat-label-pink") }

internal object LabComponents {
    const val PinInputGap = 12f
    const val PinInputCellWidth = 48f
    const val PinInputCellHeight = 56f
    const val PinInputCellRadius = 12f
    const val PinInputCellStroke = 2f
    const val PinInputCellDot = 8f
    const val PinInputTextFontSize = 16f
    const val PinInputTextLineHeight = 24f
    const val PinInputTextFontWeight = 400f
    const val PinInputTextLetterSpacing = -0.25f
    const val PinInputRolesBackground = "bg-grouped-secondary"
    const val PinInputRolesHover = "fill-quaternary"
    const val PinInputRolesBorder = "border-base"
    const val PinInputRolesActive = "border-accent"
    const val PinInputRolesDanger = "border-danger"
    const val PinInputRolesLabel = "label-primary"
    const val PinInputRolesDisabled = "label-quaternary"
    const val PinInputRolesFocus = "border-focus"
    const val SliderTrack = 4f
    const val SliderRadius = 4f
    const val SliderThumb = 12f
    const val SliderThumbStroke = 3f
    const val SliderCircularDiameter = 96f
    const val SliderCircularTrack = 4f
    const val SliderCircularThumb = 12f
    const val SliderCircularThumbStroke = 3f
    const val SliderLargeHeight = 56f
    const val SliderLargeRadius = 16f
    const val SliderLargePaddingStart = 24f
    const val SliderLargePaddingEnd = 12f
    const val SliderLargeIndicatorWidth = 3f
    const val SliderLargeIndicatorHeight = 16f
    const val SliderLargeMaskWidth = 7f
    const val SliderLargeMaskBlur = 2f
    const val SliderLargeHighlight = 0.2f
    const val SliderLargeTextFontSize = 16f
    const val SliderLargeTextLineHeight = 24f
    const val SliderLargeTextFontWeight = 500f
    const val SliderLargeTextLetterSpacing = 0f
    const val SliderLargeRolesTrack = "fill-info-primary"
    const val SliderLargeRolesLabel = "label-brand-quaternary"
    const val SliderLargeRolesActiveLabel = "label-static-light-primary"
    const val SliderLargeRolesHighlight = "bg-static-light"
    const val SliderRolesTrack = "fill-accent-tinted"
    const val SliderRolesActive = "label-accent"
    const val SliderRolesThumb = "label-static-light-primary"
    const val SliderRolesDisabled = "fill-tertiary"
    const val SliderRolesDisabledThumb = "label-quaternary"
    const val SliderRolesFocus = "border-focus"
    const val SliderRolesDanger = "label-danger"
    const val ChartsWidth = 375f
    const val ChartsPadding = 24f
    const val ChartsAxisHeight = 32f
    const val ChartsBarPlotHeight = 300f
    const val ChartsLinePlotHeight = 210f
    const val ChartsColumnPlotHeight = 268f
    const val ChartsRadialSize = 375f
    const val ChartsRadarPadding = 48f
    const val ChartsLineWidth = 2f
    const val ChartsPointRadius = 4f
    const val ChartsPointActiveRadius = 6f
    const val ChartsPointStroke = 2f
    const val ChartsActiveStroke = 3f
    const val ChartsBarWidth = 8f
    const val ChartsColumnWidth = 8f
    const val ChartsCandleWidth = 4f
    const val ChartsGridSize = 20f
    const val ChartsGridStroke = 1f
    const val ChartsDonutInner = 0.75f
    const val ChartsDonutEmphasizedInner = 0.7f
    const val ChartsRingWidth = 37.5f
    const val ChartsSegmentGap = 1f
    const val ChartsLegendGap = 24f
    const val ChartsAxisFontSize = 12f
    const val ChartsAxisLineHeight = 12f
    const val ChartsAxisFontWeight = 500f
    const val ChartsAxisLetterSpacing = 0f
    const val ChartsLegendFontSize = 14f
    const val ChartsLegendLineHeight = 12f
    const val ChartsLegendFontWeight = 500f
    const val ChartsLegendLetterSpacing = 0f
    const val ChartsLegendPaddingX = 24f
    const val ChartsLegendPaddingY = 8f
    const val ChartsLegendItemGap = 12f
    const val ChartsIndicatorSize = 12f
    const val ChartsIndicatorDot = 4f
    const val ChartsCenterFontSize = 20f
    const val ChartsCenterLineHeight = 20f
    const val ChartsCenterFontWeight = 600f
    const val ChartsCenterLetterSpacing = -0.33f
    const val ChartsRolesSurface = "bg-tertiary"
    const val ChartsRolesGrid = "border-base"
    const val ChartsRolesAxis = "label-tertiary"
    const val ChartsRolesLegend = "label-secondary"
    const val ChartsRolesLabel = "label-primary"
    const val ChartsRolesPositive = "label-success-primary"
    const val ChartsRolesNegative = "label-danger-primary"
    const val ColorPickerWidth = 390f
    const val ColorPickerPadding = 24f
    const val ColorPickerRadius = 32f
    const val ColorPickerGap = 16f
    const val ColorPickerHeader = 24f
    const val ColorPickerIcon = 24f
    const val ColorPickerSegmentHeight = 40f
    const val ColorPickerArea = 342f
    const val ColorPickerAreaRadius = 8f
    const val ColorPickerGraphGap = 12f
    const val ColorPickerThumb = 24f
    const val ColorPickerThumbStroke = 4f
    const val ColorPickerTrack = 32f
    const val ColorPickerSliderGap = 12f
    const val ColorPickerLabelGap = 8f
    const val ColorPickerValueWidth = 80f
    const val ColorPickerValueRadius = 8f
    const val ColorPickerFieldHeight = 48f
    const val ColorPickerFieldRadius = 12f
    const val ColorPickerFieldGap = 8f
    const val ColorPickerModelWidth = 97f
    const val ColorPickerStroke = 1f
    const val ColorPickerColumns = 12f
    val ColorPickerPalette = listOf("#ffffff", "#ebebeb", "#d6d6d6", "#c2c2c2", "#adadad", "#999999", "#858585", "#707070", "#5c5c5c", "#474747", "#333333", "#000000", "#013749", "#001c58", "#11043b", "#2e053d", "#3b081a", "#5c0700", "#5a1a00", "#583300", "#553d00", "#666100", "#4f5504", "#243e0d", "#004d65", "#012f7b", "#190953", "#450e59", "#541029", "#831100", "#7b2900", "#7a4900", "#785800", "#8c8500", "#6f7606", "#395619", "#006e8e", "#0042a9", "#2c0777", "#61187c", "#79193d", "#b41a00", "#ad3f00", "#a96800", "#a57b01", "#c5bc00", "#9ba40f", "#4e7a28", "#008cb4", "#0156d6", "#371a94", "#7a209e", "#99244f", "#e22400", "#da5100", "#d38200", "#d19d01", "#f5ec00", "#c3d116", "#659d34", "#00a1d8", "#0061fe", "#4d21b1", "#982abd", "#b92d5d", "#ff3e15", "#ff6a00", "#ffaa01", "#fec700", "#fdfb42", "#daec37", "#77bb41", "#04c7fc", "#3b86fe", "#5e2feb", "#be39f3", "#e63b7a", "#ff6151", "#ff8648", "#feb43f", "#fecb3e", "#fff76c", "#e4ef65", "#96d35f", "#52d6fc", "#74a6ff", "#864ffe", "#d257fe", "#ee719d", "#ff8c82", "#ffa47d", "#ffc776", "#ffd977", "#fff993", "#e9f28e", "#b1dd8a", "#92e3fd", "#a6c6ff", "#b08cfe", "#e292fe", "#f4a4c0", "#ffb5af", "#ffc5ab", "#ffd9a7", "#fee4a8", "#fffbb9", "#f2f7b7", "#cde8b5", "#cbf0ff", "#d3e1ff", "#d9c9fe", "#efcaff", "#f9d3e1", "#ffdbd8", "#ffe2d5", "#ffecd4", "#fff2d5", "#fefcdd", "#f8fadb", "#dfeed4")
    const val ColorPickerFontSize = 16f
    const val ColorPickerLineHeight = 24f
    const val ColorPickerLabelFontSize = 14f
    const val ColorPickerLabelLineHeight = 12f
    const val ColorPickerFontWeight = 500f
    val ColorPickerMaterial get() = LabMaterials.elevated
    const val ColorPickerRolesLabel = "label-primary"
    const val ColorPickerRolesSecondary = "label-secondary"
    const val ColorPickerRolesBorder = "border-base"
    const val ColorPickerRolesField = "fill-quaternary"
    const val ColorPickerRolesFocus = "border-focus"
    const val ColorPickerRolesThumb = "label-static-light-primary"
    const val ColorPickerRolesAction = "label-brand-primary"
    const val ColorPickerGlyphsEyedropWidth = 24f
    const val ColorPickerGlyphsEyedropHeight = 24f
    const val ColorPickerGlyphsEyedropSvg = "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M21.6117 2.39062C21.0429 1.82276 20.2728 1.50265 19.4691 1.5H19.4334C19.044 1.50293 18.6591 1.58435 18.3018 1.73939C17.9446 1.89442 17.6222 2.1199 17.3541 2.40234C17.3361 2.42078 17.3193 2.44035 17.3039 2.46094L14.7726 5.73094C14.5092 6.06375 14.1755 6.13781 13.9861 5.94844L13.897 5.85938C13.4748 5.43718 12.9022 5.2 12.3051 5.2C11.7081 5.2 11.1355 5.43718 10.7133 5.85938C10.2911 6.28157 10.0539 6.85418 10.0539 7.45125C10.0539 8.04832 10.2911 8.62093 10.7133 9.04313L11.1778 9.50766C11.1865 9.51636 11.1934 9.5267 11.1982 9.53808C11.2029 9.54947 11.2053 9.56166 11.2053 9.57398C11.2053 9.5863 11.2029 9.5985 11.1982 9.60989C11.1934 9.62127 11.1865 9.63161 11.1778 9.64031L2.75156 18.0647C2.53124 18.2836 2.19843 18.743 1.82109 20.2031C1.63077 20.9395 1.51593 21.5934 1.51124 21.6206C1.49236 21.7284 1.49731 21.8391 1.52573 21.9447C1.55414 22.0504 1.60535 22.1486 1.67575 22.2324C1.74614 22.3162 1.83403 22.3836 1.93323 22.4298C2.03243 22.476 2.14055 22.5 2.24999 22.5C2.29146 22.5001 2.33286 22.4966 2.37374 22.4897C2.40093 22.485 3.05062 22.3758 3.78609 22.1878C5.24249 21.8156 5.71031 21.4734 5.93531 21.2503L14.362 12.8227C14.3796 12.8052 14.4033 12.7954 14.4281 12.7954C14.4529 12.7954 14.4766 12.8052 14.4942 12.8227L14.9592 13.2877C15.3815 13.7098 15.9541 13.947 16.5513 13.947C17.1484 13.9469 17.721 13.7097 18.1432 13.2874C18.5654 12.8652 18.8025 12.2925 18.8025 11.6954C18.8025 11.0983 18.5652 10.5256 18.143 10.1034L18.0684 10.0312C17.8341 9.79688 17.9503 9.46359 18.2709 9.22781L21.5405 6.69938C21.5646 6.68004 21.5876 6.65938 21.6094 6.6375C21.8903 6.36258 22.1138 6.03448 22.2667 5.67233C22.4196 5.31019 22.4989 4.92123 22.5 4.52812C22.5012 4.13072 22.4233 3.73705 22.2707 3.37007C22.1182 3.00309 21.8942 2.67014 21.6117 2.39062ZM11.7553 13.3078C11.6184 13.4447 10.9969 13.6791 10.6589 13.3411C10.3209 13.0031 10.5539 12.3839 10.6912 12.2466L12.2381 10.6997C12.2468 10.691 12.2572 10.6841 12.2685 10.6793C12.2799 10.6746 12.2921 10.6722 12.3044 10.6722C12.3168 10.6722 12.329 10.6746 12.3403 10.6793C12.3517 10.6841 12.3621 10.691 12.3708 10.6997L13.3008 11.6292C13.3095 11.6379 13.3164 11.6483 13.3211 11.6596C13.3258 11.671 13.3283 11.6832 13.3283 11.6955C13.3283 11.7079 13.3258 11.7201 13.3211 11.7314C13.3164 11.7428 13.3095 11.7532 13.3008 11.7619L11.7553 13.3078Z\" fill=\"#1F6DED\"/>\n<path d=\"M22.4736 4.38062C22.4575 4.03672 22.3811 3.69801 22.2487 3.37939C22.1163 3.06072 21.9297 2.76771 21.6972 2.51367L21.5954 2.40747C21.0662 1.87916 20.3611 1.56692 19.6179 1.52783L19.4692 1.52344H19.4333C19.0471 1.52638 18.6655 1.60703 18.3112 1.76074C18.0012 1.89528 17.7175 2.08339 17.4733 2.31592L17.3708 2.41846C17.3536 2.43616 17.3373 2.45508 17.3225 2.47485V2.47559L14.7912 5.74512V5.74585C14.6573 5.91497 14.5037 6.01977 14.3576 6.05786C14.2292 6.09129 14.1057 6.07319 14.009 6L13.9694 5.96484L13.8801 5.87622C13.4623 5.4585 12.8961 5.2237 12.3054 5.22363C11.7145 5.22363 11.1477 5.45842 10.7299 5.87622C10.3123 6.29393 10.0774 6.86022 10.0773 7.45093C10.0773 8.04177 10.3121 8.60857 10.7299 9.02637L11.1943 9.49072L11.2199 9.52881C11.2258 9.54303 11.2287 9.55882 11.2287 9.57422C11.2287 9.58953 11.2258 9.60475 11.2199 9.6189L11.1943 9.65698L2.76777 18.0813C2.57883 18.2691 2.3014 18.6407 1.98261 19.7073L1.84345 20.209C1.74844 20.5767 1.67235 20.9238 1.61933 21.1824L1.53437 21.6248C1.5161 21.7292 1.52076 21.8366 1.54829 21.939C1.57581 22.0412 1.62526 22.1362 1.69331 22.2173C1.76149 22.2984 1.84699 22.3637 1.94306 22.4084C2.03917 22.4532 2.14393 22.4766 2.24995 22.4766L2.37007 22.4663L2.80952 22.3843C3.0669 22.333 3.41277 22.2591 3.77998 22.1653L4.28095 22.0276C5.34681 21.7104 5.72546 21.4252 5.91865 21.2336L14.3452 12.8064L14.3832 12.7808C14.3973 12.775 14.4125 12.772 14.4279 12.772C14.4589 12.772 14.4887 12.7846 14.5107 12.8064L14.9758 13.2708L15.1391 13.4194C15.5356 13.7442 16.0342 13.9234 16.5512 13.9233C17.1421 13.9233 17.7089 13.6886 18.1267 13.2708C18.5444 12.8529 18.7793 12.2862 18.7792 11.6953C18.7792 11.1045 18.5444 10.5376 18.1267 10.1199V10.1206L18.052 10.0481C17.9286 9.92473 17.8972 9.77385 17.9392 9.62402C17.9808 9.47541 18.0939 9.32867 18.257 9.20874L21.5258 6.68115L21.5925 6.62109H21.5932L21.695 6.51636C21.9263 6.26641 22.1123 5.97748 22.2451 5.66309C22.3967 5.30384 22.4754 4.91778 22.4765 4.52783L22.4736 4.38062ZM13.2993 11.6689L13.2839 11.6455L12.3544 10.7161C12.3479 10.7095 12.3395 10.7042 12.331 10.7007L12.3046 10.6956C12.2955 10.6956 12.286 10.6972 12.2775 10.7007L12.2548 10.7161L10.708 12.2629C10.6767 12.2942 10.6378 12.3559 10.6025 12.4373C10.5673 12.5182 10.536 12.6172 10.5197 12.7222C10.4871 12.9328 10.5143 13.1628 10.6757 13.3242C10.8371 13.4856 11.0674 13.5123 11.2785 13.4795C11.3837 13.4631 11.4831 13.4319 11.5642 13.3967C11.6457 13.3613 11.7072 13.3224 11.7385 13.2913L13.2839 11.7451L13.2993 11.7224C13.3028 11.7139 13.3051 11.7046 13.3051 11.6953C13.3051 11.6862 13.3027 11.6773 13.2993 11.6689ZM13.3425 11.7407L13.3176 11.7788L11.7722 13.3242C11.7349 13.3614 11.6671 13.4035 11.5832 13.4399C11.4987 13.4766 11.3953 13.5086 11.2858 13.5256C11.0676 13.5596 10.8185 13.5344 10.642 13.3579C10.4655 13.1814 10.4399 12.9326 10.4736 12.7148C10.4905 12.6057 10.5227 12.5032 10.5593 12.4189C10.5956 12.3353 10.637 12.2674 10.6743 12.23L12.2211 10.6831L12.2592 10.6575C12.2735 10.6516 12.2892 10.6487 12.3046 10.6487L12.3493 10.6575C12.3635 10.6634 12.3765 10.6722 12.3874 10.6831L13.3176 11.6125L13.3425 11.6506C13.3483 11.6648 13.352 11.68 13.352 11.6953C13.352 11.7107 13.3484 11.7265 13.3425 11.7407ZM22.519 4.67651C22.5009 5.02195 22.4231 5.36203 22.2883 5.6814C22.1342 6.04627 21.9085 6.37629 21.6254 6.65332L21.6262 6.65405C21.6038 6.67655 21.5799 6.6979 21.5551 6.71777H21.5544L18.2849 9.24609V9.24683C18.1273 9.36268 18.0219 9.50091 17.9838 9.63647C17.9463 9.77065 17.9741 9.90353 18.0849 10.0144L18.1589 10.0869H18.1596L18.3105 10.2539C18.6422 10.6587 18.8261 11.1674 18.8261 11.6953C18.8262 12.2986 18.5861 12.8771 18.1596 13.3037C17.733 13.7304 17.1545 13.9702 16.5512 13.9702C16.0234 13.9703 15.5146 13.7869 15.1098 13.4553L14.9428 13.3044L14.4777 12.8394C14.4646 12.8263 14.4465 12.8188 14.4279 12.8188C14.4188 12.8189 14.4099 12.8206 14.4016 12.824L14.3789 12.8394L5.95161 21.2666C5.75106 21.4655 5.36451 21.7537 4.29414 22.0723L3.7917 22.2107C3.42365 22.3048 3.07705 22.379 2.81904 22.4304L2.37739 22.5125L2.24995 22.5234C2.13708 22.5234 2.02559 22.4986 1.92329 22.4509C1.821 22.4033 1.73001 22.3337 1.65742 22.2473C1.58494 22.161 1.53215 22.0596 1.50288 21.9507C1.47362 21.8418 1.46879 21.7278 1.48823 21.6167L1.57319 21.1729C1.62634 20.9136 1.70281 20.5658 1.79804 20.1973L1.93794 19.6941C2.2579 18.6235 2.53825 18.2437 2.73481 18.0483L11.1613 9.62402L11.1767 9.60059C11.1801 9.59223 11.1818 9.58325 11.1818 9.57422C11.1818 9.56503 11.1802 9.55561 11.1767 9.54712L11.1613 9.52441L10.697 9.06006C10.2704 8.63347 10.0305 8.05421 10.0305 7.45093C10.0306 6.84776 10.2705 6.26904 10.697 5.84253C11.1235 5.41613 11.7022 5.17676 12.3054 5.17676C12.9085 5.17683 13.4872 5.41602 13.9138 5.84253L14.0024 5.93188L14.0368 5.96191C14.1209 6.0258 14.2292 6.04356 14.3459 6.01318C14.4797 5.97833 14.6245 5.87986 14.7539 5.71655L17.2851 2.44629C17.301 2.4251 17.3186 2.40522 17.3371 2.38623L17.4411 2.28223C17.6893 2.04589 17.9771 1.85427 18.2922 1.71753C18.6523 1.56124 19.0407 1.47952 19.4333 1.47656H19.4692L19.6208 1.48096C20.3754 1.52076 21.0911 1.83742 21.6284 2.37378L21.7324 2.48218C21.9683 2.74014 22.1582 3.03753 22.2927 3.36108C22.4463 3.73079 22.5245 4.12748 22.5234 4.52783L22.519 4.67651Z\" fill=\"#1F6DED\"/>\n</svg>\n"
    const val ColorPickerGlyphsCloseWidth = 24f
    const val ColorPickerGlyphsCloseHeight = 24f
    const val ColorPickerGlyphsCloseSvg = "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M13.5909 12L18.0441 7.54687C18.2554 7.3359 18.3743 7.04962 18.3745 6.75099C18.3748 6.45237 18.2564 6.16587 18.0455 5.95453C17.8345 5.74319 17.5482 5.62431 17.2496 5.62404C16.951 5.62378 16.6645 5.74215 16.4531 5.95312L12 10.4062L7.54687 5.95312C7.33553 5.74178 7.04888 5.62305 6.75 5.62305C6.45111 5.62305 6.16447 5.74178 5.95312 5.95312C5.74178 6.16447 5.62305 6.45111 5.62305 6.75C5.62305 7.04888 5.74178 7.33553 5.95312 7.54687L10.4062 12L5.95312 16.4531C5.74178 16.6645 5.62305 16.9511 5.62305 17.25C5.62305 17.5489 5.74178 17.8355 5.95312 18.0469C6.16447 18.2582 6.45111 18.3769 6.75 18.3769C7.04888 18.3769 7.33553 18.2582 7.54687 18.0469L12 13.5937L16.4531 18.0469C16.6645 18.2582 16.9511 18.3769 17.25 18.3769C17.5489 18.3769 17.8355 18.2582 18.0469 18.0469C18.2582 17.8355 18.3769 17.5489 18.3769 17.25C18.3769 16.9511 18.2582 16.6645 18.0469 16.4531L13.5909 12Z\" fill=\"#3C3C43\" fill-opacity=\"0.72\"/>\n<path d=\"M5.59961 6.75024C5.59961 6.44514 5.72078 6.15226 5.93652 5.93652C6.15226 5.72078 6.44514 5.59961 6.75024 5.59961C7.0552 5.59967 7.34756 5.72092 7.56323 5.93652L11.9995 10.3728L16.4365 5.93652L16.5208 5.86035C16.7254 5.69289 16.9827 5.60013 17.2495 5.60034C17.5543 5.60061 17.8464 5.72233 18.0618 5.93799C18.2771 6.15372 18.3982 6.44615 18.3979 6.75098C18.3977 7.01762 18.3049 7.27466 18.1372 7.479L18.0603 7.56323L13.6233 11.9995L18.0632 16.4365L18.1401 16.5208C18.3078 16.7255 18.4001 16.9833 18.4001 17.2502C18.4001 17.5553 18.2789 17.8476 18.0632 18.0632C17.8476 18.2789 17.5553 18.4001 17.2502 18.4001C16.9451 18.4001 16.6523 18.279 16.4365 18.0632L11.9995 13.6262L7.56323 18.0632C7.34755 18.2789 7.05526 18.4001 6.75024 18.4001C6.44514 18.4001 6.15226 18.279 5.93652 18.0632C5.72092 17.8476 5.59967 17.5552 5.59961 17.2502C5.59961 16.9451 5.72078 16.6523 5.93652 16.4365L10.3728 11.9995L5.93652 7.56323C5.72092 7.34756 5.59967 7.0552 5.59961 6.75024ZM5.64648 6.75024C5.64655 7.04277 5.76267 7.32339 5.96948 7.53027L10.4395 12.0002L10.4226 12.0164L5.96948 16.4695C5.76253 16.6764 5.64648 16.9576 5.64648 17.2502C5.64655 17.5428 5.76267 17.8234 5.96948 18.0303C6.17643 18.2372 6.45757 18.3533 6.75024 18.3533C7.04283 18.3532 7.32338 18.2372 7.53027 18.0303L12.0002 13.5603L12.0164 13.5771L16.4695 18.0303C16.6764 18.2372 16.9576 18.3533 17.2502 18.3533C17.5428 18.3532 17.8234 18.2372 18.0303 18.0303C18.2372 17.8234 18.3532 17.5428 18.3533 17.2502C18.3533 16.9942 18.2644 16.7471 18.1035 16.5508L18.0303 16.4695L13.5581 12.0002L13.5742 11.9834L18.0273 7.53027L18.1006 7.44971C18.2616 7.25362 18.3508 7.00694 18.3511 6.75098C18.3513 6.45857 18.2354 6.17789 18.0288 5.97095C17.8222 5.76407 17.5419 5.64747 17.2495 5.64722C16.9938 5.647 16.7471 5.7358 16.5508 5.89624L16.4695 5.96948L12.0164 10.4226L12.0002 10.4395L7.53027 5.96948C7.32339 5.76267 7.04277 5.64655 6.75024 5.64648C6.45757 5.64648 6.17643 5.76253 5.96948 5.96948C5.76253 6.17643 5.64648 6.45757 5.64648 6.75024Z\" fill=\"#3C3C43\" fill-opacity=\"0.72\"/>\n</svg>\n"
    const val ColorPickerDefaultValue = "#1f6ded"
    const val DragButtonHeight = 56f
    const val DragButtonPadding = 4f
    const val DragButtonRadius = 20f
    const val DragButtonHandle = 48f
    const val DragButtonHandleRadius = 16f
    const val DragButtonDragThreshold = 4f
    const val DragButtonCompletionTolerance = 4f
    const val DragButtonLabelFontSize = 16f
    const val DragButtonLabelLineHeight = 24f
    const val DragButtonLabelFontWeight = 500f
    const val DragButtonLabelLetterSpacing = 0f
    const val DragButtonRolesTrack = "fill-tertiary"
    const val DragButtonRolesLabel = "label-primary"
    const val DragButtonRolesFocus = "border-focus"
    const val DragButtonChevronViewBox = 24f
    const val DragButtonChevronX = 8.6015625f
    const val DragButtonChevronY = 5.087890625f
    // Shared contour: transform the canvas, never mutate this path.
    val DragButtonChevronPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(0.351781f, 0.351199f)
        cubicTo(0.791151f, -0.087931f, 1.486052f, -0.11523f, 1.957252f, 0.26917f)
        lineTo(2.048051f, 0.351199f)
        lineTo(6.637951f, 4.941089f)
        cubicTo(6.821851f, 5.124989f, 7.012052f, 5.313389f, 7.159352f, 5.486989f)
        cubicTo(7.315752f, 5.67119f, 7.493251f, 5.916189f, 7.598851f, 6.240889f)
        cubicTo(7.742351f, 6.682689f, 7.742451f, 7.159389f, 7.598851f, 7.601189f)
        lineTo(7.556851f, 7.719389f)
        cubicTo(7.449951f, 7.986089f, 7.296252f, 8.193989f, 7.159352f, 8.355089f)
        cubicTo(7.012052f, 8.528589f, 6.821751f, 8.71709f, 6.637951f, 8.90099f)
        lineTo(2.048051f, 13.49089f)
        lineTo(1.957252f, 13.57289f)
        cubicTo(1.486052f, 13.95709f, 0.791071f, 13.92989f, 0.351781f, 13.49089f)
        cubicTo(-0.116739f, 13.02229f, -0.116579f, 12.26219f, 0.351781f, 11.79359f)
        lineTo(4.941652f, 7.203689f)
        cubicTo(5.042252f, 7.103089f, 5.121352f, 7.023289f, 5.188652f, 6.953689f)
        cubicTo(5.199352f, 6.942689f, 5.209452f, 6.931489f, 5.218952f, 6.921489f)
        cubicTo(5.209252f, 6.911289f, 5.199652f, 6.899589f, 5.188652f, 6.888289f)
        cubicTo(5.121252f, 6.818689f, 5.042352f, 6.739089f, 4.941652f, 6.638289f)
        lineTo(0.351781f, 2.048459f)
        lineTo(0.268772f, 1.957639f)
        cubicTo(-0.115718f, 1.486409f, -0.087369f, 0.790599f, 0.351781f, 0.351199f)
        close()
    } }
    const val ContextMenuWidth = 256f
    const val ContextMenuPadding = 4f
    const val ContextMenuRadius = 12f
    const val ContextMenuCornerSmoothing = 0.6f
    const val ContextMenuStroke = 1f
    val ContextMenuShadow get() = LabShadows.xs
    val ContextMenuMaterial get() = LabMaterials.elevated
    const val ContextMenuItemHeight = 40f
    const val ContextMenuItemPaddingX = 12f
    const val ContextMenuItemPaddingY = 8f
    const val ContextMenuItemTop = 2f
    const val ContextMenuItemGap = 4f
    const val ContextMenuItemLabelGap = 8f
    const val ContextMenuItemIcon = 16f
    const val ContextMenuItemRadius = 8f
    const val ContextMenuItemFontSize = 16f
    const val ContextMenuItemLineHeight = 24f
    const val ContextMenuItemFontWeight = 400f
    const val ContextMenuItemLetterSpacing = -0.25f
    const val ContextMenuRolesLabel = "label-primary"
    const val ContextMenuRolesDisabled = "label-quaternary"
    const val ContextMenuRolesDanger = "label-danger"
    const val ContextMenuRolesHighlight = "fill-quaternary"
    const val ContextMenuRolesBorder = "border-base"
    const val ContextMenuRolesFocus = "border-focus"
    const val MenubarPadding = 4f
    const val MenubarRadius = 20f
    val MenubarMaterial get() = LabMaterials.soft
    const val MenubarPanelGap = 4f
    const val MenubarItemHeight = 40f
    const val MenubarItemPaddingX = 16f
    const val MenubarItemPaddingY = 8f
    const val MenubarItemGap = 8f
    const val MenubarItemRadius = 12f
    const val MenubarItemActiveRadius = 16f
    const val MenubarItemFontSize = 16f
    const val MenubarItemLineHeight = 24f
    const val MenubarItemFontWeight = 400f
    const val MenubarItemLetterSpacing = -0.25f
    const val MenubarRolesLabel = "label-primary"
    const val MenubarRolesDisabled = "label-quaternary"
    const val MenubarRolesHover = "fill-quaternary"
    const val MenubarRolesActive = "bg-static-light"
    const val MenubarRolesActiveLabel = "label-static-dark-primary"
    const val DockHeight = 80f
    const val DockPadding = 16f
    const val DockGap = 12f
    const val DockRadius = 28f
    const val DockCornerSmoothing = 0.6f
    val DockMaterial get() = LabMaterials.soft
    val DockItemShadow get() = LabShadows.xl
    const val DockItemStatesRestSize = 48f
    const val DockItemStatesRestRadius = 12f
    const val DockItemStatesRestIcon = 24f
    const val DockItemStatesNeighborSize = 56f
    const val DockItemStatesNeighborRadius = 16f
    const val DockItemStatesNeighborIcon = 24f
    const val DockItemStatesActiveSize = 80f
    const val DockItemStatesActiveRadius = 20f
    const val DockItemStatesActiveIcon = 32f
    const val DockItemSheen0Position = 0f
    const val DockItemSheen0Alpha = 0.3f
    const val DockItemSheen1Position = 0.02f
    const val DockItemSheen1Alpha = 0.2f
    const val DockItemSheen2Position = 1f
    const val DockItemSheen2Alpha = 0.05f
    const val DockRolesBackground = "bg-secondary"
    const val DockRolesLabel = "label-primary"
    const val DockRolesDisabled = "label-quaternary"
    const val DockRolesFocus = "border-focus"
    const val DockRolesCurrent = "label-primary"
    const val DockRolesSheen = "bg-static-light"
    val FileUploadS = LabFileUploadMetrics(40f, 8f, 9999f)
    val FileUploadM = LabFileUploadMetrics(48f, 12f, 16f)
    val FileUploadL = LabFileUploadMetrics(56f, 16f, 16f)
    const val FileUploadStroke = 1f
    const val FileUploadDragStroke = 2f
    const val FileUploadDragOpacity = 0.1f
    const val FileUploadDragDot = 0.01f
    const val FileUploadRolesSurface = "bg-primary"
    const val FileUploadRolesBorder = "border-base"
    const val FileUploadRolesDragBorder = "border-accent"
    const val FileUploadRolesHover = "fill-quaternary"
    const val FileUploadRolesDrag = "fill-accent"
    const val FileUploadRolesLabel = "label-primary"
    const val FileUploadRolesSecondary = "label-secondary"
    const val FileUploadRolesDisabled = "label-quaternary"
    const val FileUploadRolesError = "border-danger"
    const val FileUploadInputPaddingX = 16f
    const val FileUploadInputGap = 8f
    const val FileUploadInputIcon = 24f
    const val FileUploadInputDragDash = 6f
    const val FileUploadInputTextFontSize = 16f
    const val FileUploadInputTextLineHeight = 24f
    const val FileUploadInputTextFontWeight = 400f
    const val FileUploadInputTextLetterSpacing = -0.25f
    const val FileUploadZoneRadius = 24f
    const val FileUploadZoneMinHeight = 381.2f
    const val FileUploadZonePaddingY = 44.6f
    const val FileUploadZonePaddingX = 96f
    const val FileUploadZoneGap = 24f
    const val FileUploadZoneDragDash = 8f
    const val FileUploadZoneStripePitch = 11.342167f
    const val FileUploadZoneTitleFontSize = 24f
    const val FileUploadZoneTitleLineHeight = 24f
    const val FileUploadZoneTitleFontWeight = 500f
    const val FileUploadZoneTitleLetterSpacing = -0.5f
    const val FileUploadZoneCaptionFontSize = 14f
    const val FileUploadZoneCaptionLineHeight = 12f
    const val FileUploadZoneCaptionFontWeight = 500f
    const val FileUploadZoneCaptionLetterSpacing = 0f
    const val FileUploadIllustrationWidth = 256f
    const val FileUploadIllustrationHeight = 128f
    const val FileUploadIllustrationDragWidth = 320f
    const val FileUploadIllustrationDragHeight = 160f
    const val FileUploadIllustrationBackRadius = 12f
    const val FileUploadIllustrationBackStroke = 1.5f
    const val FileUploadIllustrationFrontStroke = 2f
    const val FileUploadIllustrationPaperRole = "bg-grouped-secondary"
    const val FileUploadIllustrationFoldRole = "bg-grouped-tertiary"
    const val FileUploadIllustrationLinesRole = "fill-primary"
    const val FileUploadIllustrationLineOpacity = 0.5f
    val FileUploadIllustrationRestBackShadow get() = LabShadows.xs
    val FileUploadIllustrationRestFrontShadow get() = LabShadows.s
    val FileUploadIllustrationHoverShadow get() = LabShadows.s
    val FileUploadIllustrationDragShadow get() = LabShadows.m
    const val FileUploadIllustrationBodyViewBox = 84f
    const val FileUploadIllustrationBodyX = 0f
    const val FileUploadIllustrationBodyY = 0f
    const val FileUploadIllustrationBodyWidth = 84f
    const val FileUploadIllustrationBodyHeight = 120f
    // Shared contour: transform the canvas, never mutate this path.
    val FileUploadIllustrationBodyPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(36f, 0f)
        cubicTo(47.7819f, 0.000016f, 57.3328f, 9.5511f, 57.333f, 21.333f)
        cubicTo(57.333f, 23.3505f, 57.3335f, 24.3596f, 57.4023f, 24.6533f)
        cubicTo(57.722f, 26.0171f, 57.9829f, 26.278f, 59.3467f, 26.5977f)
        cubicTo(59.6404f, 26.6665f, 60.6495f, 26.667f, 62.667f, 26.667f)
        cubicTo(74.2647f, 26.6672f, 83.701f, 35.9218f, 83.9932f, 47.4492f)
        lineTo(84f, 48f)
        lineTo(84f, 96f)
        cubicTo(84f, 107.314f, 84.0001f, 112.971f, 80.4854f, 116.485f)
        cubicTo(76.9706f, 120f, 71.3137f, 120f, 60f, 120f)
        lineTo(24f, 120f)
        cubicTo(12.6863f, 120f, 7.02937f, 120f, 3.51465f, 116.485f)
        cubicTo(-0.000069f, 112.971f, 0f, 107.314f, 0f, 96f)
        lineTo(0f, 24f)
        cubicTo(0f, 12.6863f, -0.00007f, 7.02937f, 3.51465f, 3.51465f)
        cubicTo(7.02937f, -0.00007f, 12.6863f, 0f, 24f, 0f)
        lineTo(36f, 0f)
        close()
        moveTo(80.6484f, 12.3311f)
        cubicTo(80.7825f, 12.6198f, 80.9106f, 12.9145f, 81.0342f, 13.2148f)
        cubicTo(80.9106f, 12.9145f, 80.7825f, 12.6198f, 80.6484f, 12.3311f)
        close()
        moveTo(70.7852f, 2.96582f)
        cubicTo(71.0855f, 3.08938f, 71.3802f, 3.21749f, 71.6689f, 3.35156f)
        cubicTo(71.3802f, 3.21749f, 71.0855f, 3.08938f, 70.7852f, 2.96582f)
        close()
    } }
    const val FileUploadIllustrationLinesViewBox = 60f
    const val FileUploadIllustrationLinesX = 12f
    const val FileUploadIllustrationLinesY = 66f
    // Shared contour: transform the canvas, never mutate this path.
    val FileUploadIllustrationLinesPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(57f, 36f)
        cubicTo(58.6569f, 36f, 60f, 37.3431f, 60f, 39f)
        cubicTo(59.9999f, 40.6568f, 58.6568f, 42f, 57f, 42f)
        lineTo(3f, 42f)
        cubicTo(1.34331f, 41.9999f, 0.000117f, 40.6567f, 0f, 39f)
        cubicTo(0f, 37.3432f, 1.34324f, 36.0001f, 3f, 36f)
        lineTo(57f, 36f)
        close()
        moveTo(57f, 24f)
        cubicTo(58.6569f, 24f, 60f, 25.3431f, 60f, 27f)
        cubicTo(59.9998f, 28.6567f, 58.6568f, 30f, 57f, 30f)
        lineTo(3f, 30f)
        cubicTo(1.34331f, 29.9999f, 0.00016f, 28.6567f, 0f, 27f)
        cubicTo(0f, 25.3432f, 1.34322f, 24.0001f, 3f, 24f)
        lineTo(57f, 24f)
        close()
        moveTo(57f, 12f)
        cubicTo(58.6569f, 12f, 60f, 13.3431f, 60f, 15f)
        cubicTo(59.9999f, 16.6567f, 58.6568f, 18f, 57f, 18f)
        lineTo(3f, 18f)
        cubicTo(1.34331f, 17.9999f, 0.000147f, 16.6567f, 0f, 15f)
        cubicTo(0f, 13.3432f, 1.34322f, 12.0001f, 3f, 12f)
        lineTo(57f, 12f)
        close()
        moveTo(27f, 0f)
        cubicTo(28.6569f, 0f, 30f, 1.34315f, 30f, 3f)
        cubicTo(29.9998f, 4.65666f, 28.6567f, 6f, 27f, 6f)
        lineTo(3f, 6f)
        cubicTo(1.34337f, 5.9999f, 0.000223f, 4.6566f, 0f, 3f)
        cubicTo(0f, 1.34321f, 1.34323f, 0.000102f, 3f, 0f)
        lineTo(27f, 0f)
        close()
    } }
    const val FileUploadIllustrationFoldViewBox = 27f
    const val FileUploadIllustrationFoldX = 50.688202f
    const val FileUploadIllustrationFoldY = 5.87921f
    // Shared contour: transform the canvas, never mutate this path.
    val FileUploadIllustrationFoldPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(0f, 0f)
        cubicTo(3.51444f, 3.13119f, 7.69931f, 7.38453f, 12.8594f, 12.6299f)
        lineTo(16.5498f, 16.3809f)
        cubicTo(20.3746f, 20.2689f, 23.6285f, 23.5792f, 26.2529f, 26.4551f)
        cubicTo(22.2916f, 23.3493f, 17.2999f, 21.4971f, 11.876f, 21.4971f)
        cubicTo(11.1913f, 21.4971f, 10.5135f, 21.5271f, 9.84375f, 21.585f)
        cubicTo(7.75884f, 21.765f, 5.77903f, 19.7851f, 5.95898f, 17.7002f)
        cubicTo(6.01682f, 17.0303f, 6.0459f, 16.3518f, 6.0459f, 15.667f)
        cubicTo(6.04579f, 9.6362f, 3.75695f, 4.13984f, 0f, 0f)
        close()
    } }
    const val FileUploadIllustrationFoldGradientX1 = 5.31522f
    const val FileUploadIllustrationFoldGradientY1 = 22.1203f
    const val FileUploadIllustrationFoldGradientX2 = 14.2383f
    const val FileUploadIllustrationFoldGradientY2 = 13.5439f
    const val FileUploadIllustrationFoldGradientStop = 0.883035f
    const val FileUploadIllustrationLayoutsRestLeftX = 37.621502f
    const val FileUploadIllustrationLayoutsRestLeftY = 49.134785f
    const val FileUploadIllustrationLayoutsRestLeftRotation = -10f
    const val FileUploadIllustrationLayoutsRestLeftScale = 0.666667f
    const val FileUploadIllustrationLayoutsRestRightX = 167.48053f
    const val FileUploadIllustrationLayoutsRestRightY = 37.781094f
    const val FileUploadIllustrationLayoutsRestRightRotation = 14.999999f
    const val FileUploadIllustrationLayoutsRestRightScale = 0.666667f
    const val FileUploadIllustrationLayoutsRestFrontX = 89.993088f
    const val FileUploadIllustrationLayoutsRestFrontY = 1.000001f
    const val FileUploadIllustrationLayoutsRestFrontRotation = 4f
    const val FileUploadIllustrationLayoutsRestFrontScale = 1f
    const val FileUploadIllustrationLayoutsHoverLeftX = 32.443417f
    const val FileUploadIllustrationLayoutsHoverLeftY = 43.955261f
    const val FileUploadIllustrationLayoutsHoverLeftRotation = -10f
    const val FileUploadIllustrationLayoutsHoverLeftScale = 0.766667f
    const val FileUploadIllustrationLayoutsHoverRightX = 164.976593f
    const val FileUploadIllustrationLayoutsHoverRightY = 30.898499f
    const val FileUploadIllustrationLayoutsHoverRightRotation = 14.999999f
    const val FileUploadIllustrationLayoutsHoverRightScale = 0.766667f
    const val FileUploadIllustrationLayoutsHoverFrontX = 84.336243f
    const val FileUploadIllustrationLayoutsHoverFrontY = -8.417542f
    const val FileUploadIllustrationLayoutsHoverFrontRotation = 4f
    const val FileUploadIllustrationLayoutsHoverFrontScale = 1.15f
    const val FileUploadIllustrationLayoutsDragLeftX = 47.169067f
    const val FileUploadIllustrationLayoutsDragLeftY = 53.482544f
    const val FileUploadIllustrationLayoutsDragLeftRotation = -14.999999f
    const val FileUploadIllustrationLayoutsDragLeftScale = 0.766667f
    const val FileUploadIllustrationLayoutsDragRightX = 215.691956f
    const val FileUploadIllustrationLayoutsDragRightY = 40.342285f
    const val FileUploadIllustrationLayoutsDragRightRotation = 19.999999f
    const val FileUploadIllustrationLayoutsDragRightScale = 0.766667f
    const val FileUploadIllustrationLayoutsDragFrontX = 116.262573f
    const val FileUploadIllustrationLayoutsDragFrontY = 2.528317f
    const val FileUploadIllustrationLayoutsDragFrontRotation = 4f
    const val FileUploadIllustrationLayoutsDragFrontScale = 1.15f
    const val FileUploadIllustrationLayoutsActiveFrontX = 85.705467f
    const val FileUploadIllustrationLayoutsActiveFrontY = 3.783615f
    const val FileUploadIllustrationLayoutsActiveFrontRotation = 0f
    const val FileUploadIllustrationLayoutsActiveFrontScale = 1f
    const val FileUploadIconViewBox = 24f
    const val FileUploadIconX = 0f
    const val FileUploadIconY = 0f
    // Shared contour: transform the canvas, never mutate this path.
    val FileUploadIconPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(12.2481f, 1.74902f)
        cubicTo(13.0107f, 1.74904f, 13.7449f, 2.04133f, 14.2998f, 2.56445f)
        lineTo(18.7354f, 6.74609f)
        cubicTo(19.5008f, 7.47305f, 19.9358f, 8.48148f, 19.9395f, 9.53711f)
        lineTo(19.9395f, 16.4903f)
        cubicTo(19.9395f, 17.3616f, 19.9394f, 18.0565f, 19.8936f, 18.6172f)
        cubicTo(19.8466f, 19.1925f, 19.7488f, 19.6859f, 19.5186f, 20.1377f)
        cubicTo(19.1479f, 20.8652f, 18.5556f, 21.4564f, 17.8282f, 21.8272f)
        cubicTo(17.3763f, 22.0574f, 16.883f, 22.1561f, 16.3077f, 22.2032f)
        cubicTo(15.7469f, 22.2489f, 15.0519f, 22.2491f, 14.1807f, 22.2491f)
        lineTo(10.7549f, 22.2491f)
        cubicTo(9.88285f, 22.2491f, 8.25225f, 22.2489f, 7.69141f, 22.2032f)
        cubicTo(7.11612f, 22.1561f, 6.62272f, 22.0574f, 6.1709f, 21.8272f)
        cubicTo(5.4434f, 21.4564f, 4.85121f, 20.8652f, 4.48047f, 20.1377f)
        cubicTo(4.25029f, 19.6859f, 4.15247f, 19.1925f, 4.10547f, 18.6172f)
        cubicTo(4.05968f, 18.0565f, 4.05957f, 17.3616f, 4.05957f, 16.4903f)
        lineTo(4.05957f, 7.50781f)
        cubicTo(4.05957f, 6.63677f, 4.05971f, 5.94245f, 4.10547f, 5.38183f)
        cubicTo(4.15247f, 4.80661f, 4.25031f, 4.31311f, 4.48047f, 3.86133f)
        cubicTo(4.85125f, 3.13363f, 5.44322f, 2.54169f, 6.1709f, 2.1709f)
        cubicTo(6.62272f, 1.94068f, 7.11612f, 1.8429f, 7.69141f, 1.7959f)
        cubicTo(8.25222f, 1.75012f, 9.88284f, 1.74901f, 10.7549f, 1.74902f)
        lineTo(12.2481f, 1.74902f)
        close()
        moveTo(7.22168f, 18.1875f)
        lineTo(7.21875f, 18.1885f)
        lineTo(7.13282f, 18.1924f)
        lineTo(7.12989f, 18.1924f)
        cubicTo(6.67639f, 18.2387f, 6.3225f, 18.6223f, 6.32227f, 19.0879f)
        cubicTo(6.32247f, 19.5535f, 6.67634f, 19.9371f, 7.12989f, 19.9834f)
        lineTo(7.13282f, 19.9844f)
        lineTo(7.21875f, 19.9883f)
        lineTo(14.3106f, 19.9883f)
        cubicTo(14.8075f, 19.9883f, 15.2108f, 19.5848f, 15.211f, 19.0879f)
        cubicTo(15.2107f, 18.5911f, 14.8075f, 18.1875f, 14.3106f, 18.1875f)
        lineTo(7.22168f, 18.1875f)
        close()
        moveTo(7.21973f, 14.9073f)
        lineTo(7.13379f, 14.9112f)
        lineTo(7.13086f, 14.9121f)
        cubicTo(6.67708f, 14.9582f, 6.32249f, 15.3418f, 6.32227f, 15.8076f)
        cubicTo(6.32247f, 16.2735f, 6.67707f, 16.6571f, 7.13086f, 16.7032f)
        lineTo(7.13379f, 16.7032f)
        lineTo(7.21973f, 16.7071f)
        lineTo(10.6368f, 16.708f)
        cubicTo(11.1334f, 16.7078f, 11.5369f, 16.3044f, 11.5372f, 15.8076f)
        cubicTo(11.5369f, 15.311f, 11.1334f, 14.9075f, 10.6368f, 14.9073f)
        lineTo(7.21973f, 14.9073f)
        close()
        moveTo(11.4707f, 3.07715f)
        lineTo(11.4707f, 7.02734f)
        cubicTo(11.4707f, 7.45054f, 11.4698f, 7.81487f, 11.4942f, 8.11426f)
        cubicTo(11.52f, 8.42942f, 11.5781f, 8.74193f, 11.7305f, 9.04101f)
        cubicTo(11.9586f, 9.48826f, 12.3223f, 9.85207f, 12.7696f, 10.0801f)
        cubicTo(13.0686f, 10.2324f, 13.3802f, 10.2897f, 13.6954f, 10.3155f)
        cubicTo(13.9949f, 10.3399f, 14.3598f, 10.3399f, 14.7832f, 10.3399f)
        lineTo(18.6114f, 10.3399f)
        lineTo(18.6114f, 9.64355f)
        cubicTo(18.6114f, 9.3486f, 18.6112f, 9.19437f, 18.5782f, 9.01758f)
        cubicTo(18.5532f, 8.8844f, 18.4913f, 8.68751f, 18.4346f, 8.56445f)
        cubicTo(18.3594f, 8.4013f, 18.2933f, 8.30852f, 18.168f, 8.13183f)
        cubicTo(18.0535f, 7.97039f, 17.9301f, 7.81222f, 17.8204f, 7.70801f)
        lineTo(13.8858f, 3.92871f)
        cubicTo(13.5666f, 3.62218f, 13.4006f, 3.46201f, 13.2081f, 3.34765f)
        cubicTo(13.0385f, 3.24703f, 12.8541f, 3.17283f, 12.6622f, 3.12793f)
        cubicTo(12.444f, 3.07694f, 12.2126f, 3.07715f, 11.7696f, 3.07715f)
        lineTo(11.4707f, 3.07715f)
        close()
    } }
    val CalendarS = LabCalendarMetrics(320f, 16f, 56f, 4f, 24f, 8f, 8f, 14f, 12f, 12f, 12f, 16f, 24f, 500f, 0f)
    val CalendarM = LabCalendarMetrics(400f, 24f, 88f, 8f, 40f, 12f, 12f, 16f, 24f, 14f, 12f, 20f, 20f, 600f, -0.33f)
    const val CalendarRadius = 24f
    const val CalendarStroke = 1f
    const val CalendarGap = 8f
    const val CalendarIcon = 16f
    const val CalendarWeeks = 6f
    const val CalendarDays = 7f
    val CalendarMaterial get() = LabMaterials.base
    const val CalendarFontWeight = 500f
    const val CalendarDotsDiameter = 4f
    const val CalendarDotsWidth = 20f
    const val CalendarDotsBottom = 3f
    const val CalendarDotsMax = 5f
    const val CalendarRolesLabel = "label-primary"
    const val CalendarRolesWeekday = "label-secondary"
    const val CalendarRolesDisabled = "label-tertiary"
    const val CalendarRolesInverted = "label-inverted-primary"
    const val CalendarRolesHeader = "bg-primary"
    const val CalendarRolesActive = "bg-inverted"
    const val CalendarRolesHover = "fill-quaternary"
    const val CalendarRolesBorder = "border-base"
    const val CalendarRolesFocus = "border-focus"
    val DataTableS = LabDataTableMetrics(48f)
    val DataTableM = LabDataTableMetrics(64f)
    const val DataTableRadius = 16f
    const val DataTableGap = 16f
    const val DataTableStrokeWidth = 1f
    const val DataTableCellPaddingX = 12f
    const val DataTableCellGap = 8f
    const val DataTableCellTextGap = 4f
    const val DataTableCellContentSizesS = 16f
    const val DataTableCellContentSizesM = 20f
    const val DataTableCellContentSizesL = 24f
    const val DataTableCellLabelFontSize = 16f
    const val DataTableCellLabelLineHeight = 24f
    const val DataTableCellLabelFontWeight = 400f
    const val DataTableCellLabelLetterSpacing = -0.25f
    const val DataTableCellCaptionFontSize = 14f
    const val DataTableCellCaptionLineHeight = 12f
    const val DataTableCellCaptionFontWeight = 500f
    const val DataTableCellCaptionLetterSpacing = 0f
    const val DataTableSortGlyphViewBox = 16f
    const val DataTableSortGlyphX = 1.8255208730697632f
    const val DataTableSortGlyphY = 1.3059896230697632f
    const val DataTableSortGlyphDescending = "M 6.5988135447088805 9.822280014771591 C 6.818546887926711 10.041946669387505 6.832146701261275 10.390012732791776 6.6398800333962535 10.625679399584474 L 6.5988135447088805 10.671212260848653 L 4.565639931273198 12.703746493997945 C 4.440666591200469 12.828746491029763 4.32144668895387 12.948679805286867 4.213420022710645 13.040346471763687 C 4.100080019481427 13.136546468732329 3.9597667282933373 13.236679234707456 3.7785267213134706 13.295545898076904 C 3.524220040763315 13.378145893635976 3.2502736689905176 13.378145893635976 2.995973664160749 13.295545898076904 L 2.867066775059453 13.244145396774647 C 2.745913437164072 13.186545396648295 2.645406622242689 13.112479802541769 2.5604266190028486 13.040346471763687 C 2.4524199501184607 12.948679805286867 2.333813320077742 12.828746491029763 2.208866653084237 12.703746493997945 L 0.17565999880628425 10.671212260848653 C -0.05857334685111121 10.436945607787411 -0.05853333226522192 10.056546667832833 0.17565999880628425 9.822280014771591 C 0.40996667804685616 9.588013361710349 0.7903065884904209 9.588013361710349 1.0246199235831641 9.822280014771591 L 2.758346946516076 11.555345896674151 L 2.758346946516076 0.5996134138777461 L 2.7609469806609703 0.5384132734242336 C 2.7917069816022266 0.23592662251060592 3.047360141046628 0.00005333333071959534 3.357953475928651 0 C 3.6685868253965634 0.000006666666339949417 3.924193622360243 0.2358999394985951 3.9549602890877784 0.5384132734242336 L 3.9582135901562276 0.5996134138777461 L 3.9582135901562276 11.614612303551349 L 5.749879985053885 9.822280014771591 L 5.795480241558165 9.781279649534227 C 6.031080242282582 9.58901299118414 6.379146879222055 9.602613360155678 6.5988135447088805 9.822280014771591 Z"
    const val DataTableSortGlyphAscending = "M 12.173073128309847 2.716259573969581 C 12.40733979296453 2.9505795731866313 12.40733979296453 3.3309131268474412 12.173073128309847 3.5652197944925934 C 11.93873978592416 3.799493123273893 11.558406153836671 3.799506454845791 11.324072811450984 3.5652197944925934 L 9.59100557221629 1.8314928573587415 L 9.590339271743408 12.787859295141924 L 9.587738919707068 12.849059753486868 C 9.557005584394455 13.151593074836246 9.301338792870737 13.387459754943846 8.990738782268327 13.387459754943846 C 8.680205449396922 13.387393088280447 8.424539281238463 13.151526416976756 8.393739280612479 12.849059753486868 L 8.390472628103257 12.787859295141924 L 8.390472628103257 1.7728994266415086 L 6.598805915314153 3.5652197944925934 L 6.55327241601374 3.6062328753872084 C 6.317605737558318 3.798479546313555 5.969539021145983 3.784899780680406 5.749872355659157 3.5652197944925934 C 5.530205690172331 3.345539808304781 5.51660595631063 2.9974931164096024 5.708872624175651 2.7618331253369606 L 5.749872355659157 2.716259573969581 L 7.783072354084939 0.68371294305447 C 7.908072357302784 0.5587129460226529 8.02727255027967 0.438846309493255 8.13527255337778 0.34711964100878523 C 8.248672558617615 0.25091297825419456 8.388872561241286 0.15081957617895278 8.570205909097274 0.09191291312675548 C 8.824539252792546 0.009286249456833887 9.098406231176456 0.009299581028732087 9.352739574871729 0.09191291312675548 L 9.481672531071679 0.14334631619214794 C 9.602805871608222 0.2009129824216999 9.703272473261562 0.2749663079058027 9.78827247386024 0.34711964100878523 C 9.896339144755245 0.4388329679872496 10.014871855100433 0.5587462749523984 10.139871858318276 0.68371294305447 L 12.173073128309847 2.716259573969581 Z"
    const val DataTableRolesPrimary = "bg-primary"
    const val DataTableRolesSecondary = "bg-secondary"
    const val DataTableRolesTertiary = "bg-tertiary"
    const val DataTableRolesLabel = "label-primary"
    const val DataTableRolesCaption = "label-secondary"
    const val DataTableRolesBorder = "border-base"
    const val DataTableRolesFocus = "border-focus"
    val ButtonS = LabButtonMetrics(36f, 9999f, 12f, 8f, 20f, 14f, 12f, 0f, 500f, 0f, 0.72f)
    val ButtonM = LabButtonMetrics(48f, 16f, 12f, 12f, 24f, 16f, 24f, 0f, 400f, -0.25f, 1f)
    val ButtonL = LabButtonMetrics(56f, 16f, 16f, 16f, 24f, 16f, 24f, 0f, 400f, -0.25f, 1f)
    const val ButtonFontWeight = 500f
    const val ButtonLabelPaddingX = 8f
    const val ButtonLabelGap = 8f
    const val ButtonDescriptionOpacity = 0.72f
    const val ButtonLoaderPeriodMs = 800f
    const val ButtonLoaderSize = 24f
    const val ButtonLoaderSegmentX = 11f
    const val ButtonLoaderSegmentY = 2f
    const val ButtonLoaderSegmentWidth = 2f
    const val ButtonLoaderSegmentHeight = 7f
    const val ButtonLoaderSegmentRadius = 1f
    const val ButtonLoaderCount = 8f
    const val ButtonFillHighlight = 0.2f
    const val ButtonFillHoverHighlight = 0.32f
    const val ButtonFillPressedShade = 0.12f
    const val ButtonInnerShadowX = 0f
    const val ButtonInnerShadowY = -1f
    const val ButtonInnerShadowBlur = 1f
    val InputS = LabInputMetrics(36f, 16f, 16f, 8f, 20f, 14f, 12f, 500f, 0f)
    val InputM = LabInputMetrics(48f, 12f, 16f, 12f, 24f, 16f, 24f, 400f, -0.25f)
    val InputL = LabInputMetrics(56f, 12f, 16f, 16f, 24f, 16f, 24f, 400f, -0.25f)
    const val InputLabelFontSize = 12f
    const val InputLabelLineHeight = 12f
    const val InputLabelFontWeight = 500f
    const val InputLabelPaddingX = 4f
    const val InputLabelOverhang = 8f
    const val InputHelperGap = 8f
    const val InputHelperPaddingX = 4f
    const val InputStrokeWidth = 1f
    const val InputAdornmentWidth = 32f
    const val InputAdornmentIconSize = 16f
    const val InputAdornmentPaddingOuter = 12f
    const val InputAdornmentPaddingInner = 4f
    const val TextareaHeight = 112f
    const val TextareaRows = 3f
    const val TextareaLabelFontSize = 14f
    const val TextareaLabelLineHeight = 12f
    const val TextareaPaddingTop = 16f
    const val TextareaPaddingBottom = 24f
    const val TextareaPaddingStart = 20f
    const val TextareaPaddingEnd = 16f
    const val CardRadius = 16f
    const val CardPadding = 24f
    const val CardGap = 16f
    const val CardCornerSmoothing = 0.6f
    const val CardStrokeWidth = 1f
    const val CardMediaHeight = 200f
    const val CardCaptionGap = 8f
    const val CardTextGap = 2f
    const val CardTitleGap = 4f
    const val CardTextTitleFontSize = 20f
    const val CardTextTitleLineHeight = 20f
    const val CardTextTitleFontWeight = 500f
    const val CardTextTitleLetterSpacing = -0.33f
    const val CardTextDescriptionFontSize = 16f
    const val CardTextDescriptionLineHeight = 24f
    const val CardTextDescriptionFontWeight = 400f
    const val CardTextDescriptionLetterSpacing = -0.25f
    const val CardTextCaptionFontSize = 14f
    const val CardTextCaptionLineHeight = 12f
    const val CardTextCaptionFontWeight = 500f
    const val CardTextCaptionLetterSpacing = 0f
    const val SheetTopRadius = 32f
    const val SheetPaddingX = 16f
    const val SheetPaddingBottom = 16f
    const val SheetContentGap = 24f
    const val SheetHeaderGap = 8f
    const val SheetTypographyTitleFontSize = 20f
    const val SheetTypographyTitleLineHeight = 20f
    const val SheetTypographyTitleFontWeight = 600f
    const val SheetTypographyTitleLetterSpacing = -0.33f
    const val SheetTypographyDescriptionFontSize = 16f
    const val SheetTypographyDescriptionLineHeight = 24f
    const val SheetTypographyDescriptionFontWeight = 400f
    const val SheetTypographyDescriptionLetterSpacing = -0.25f
    const val SheetBodyHeightsFull = 776f
    const val SheetBodyHeightsTwoThirds = 540f
    const val SheetBodyHeightsOneThird = 270f
    const val SheetDragAreaHeight = 24f
    const val SheetDragWidth = 36f
    const val SheetDragHeight = 4f
    const val SheetDragRadius = 4f
    const val SheetDragTop = 14f
    const val SheetDragCenterOffset = 0.5f
    const val SnackbarRadius = 9999f
    const val SnackbarPaddingStart = 12f
    const val SnackbarPaddingEnd = 8f
    const val SnackbarPaddingY = 8f
    const val SnackbarActionGap = 24f
    const val SnackbarLabelGap = 12f
    const val SnackbarFontSize = 16f
    const val SnackbarLineHeight = 24f
    const val SnackbarFontWeight = 500f
    const val SnackbarStrokeWidth = 1f
    val SnackbarMaterial get() = LabMaterials.elevated
    const val SnackbarDurationMs = 5000f
    const val SnackbarTimerSize = 32f
    const val SnackbarTimerStrokeWidth = 3f
    const val SnackbarTimerWarningSeconds = 2f
    val SnackbarTimerSweeps = listOf(360f, 270f, 225f, 135f, 75f)
    val SwitchS = LabSwitchMetrics(28f, 16f, 24f, 8f, 16f, 24f, -0.25f, 400f)
    val SwitchM = LabSwitchMetrics(36f, 20f, 24f, 8f, 16f, 24f, -0.25f, 400f)
    val SwitchL = LabSwitchMetrics(44f, 24f, 24f, 12f, 20f, 20f, -0.33f, 500f)
    const val SwitchThumbPadding = 2f
    const val SwitchThumbHoverPadding = 1f
    const val SwitchThumbPressedPadding = 4f
    const val SwitchThumbFillRole = "bg-static-light"
    const val SwitchThumbDisabledFillRole = "control-bg"
    val SwitchThumbShadow get() = LabShadows.xs
    val SwitchThumbHoverShadow get() = LabShadows.s
    val SwitchThumbDisabledShadow = emptyList<LabShadowLayer>()
    val SwitchThumbNeutralIconHoverShadow get() = LabShadows.xs
    val SwitchThumbColoredPressedShadow = listOf(
        LabShadowLayer(0f, 0f, 1f, 0f, "bg-static-dark", 0.12f),
        LabShadowLayer(0f, 1f, 1f, 0f, "bg-static-dark", 0.04f),
        LabShadowLayer(0f, 3f, 2f, 0f, "bg-static-dark", 0.02f),
        LabShadowLayer(0f, 6f, 2f, 0f, "bg-static-dark", 0.01f),
    )
    const val SwitchThumbColoredPressedShadowMinimumTrackHeight = 20f
    const val SwitchTrackNeutralRole = "fill-secondary"
    const val SwitchTrackNeutralHoverRole = "fill-primary"
    const val SwitchTrackAccentRole = "fill-accent"
    const val SwitchTrackDangerRole = "fill-danger"
    const val SwitchTrackDisabledRole = "fill-tertiary"
    const val SwitchLabelRole = "label-primary"
    const val SwitchColoredFillHighlight = 0.2f
    const val SwitchColoredFillHoverHighlight = 0.32f
    const val SwitchColoredFillPressedShade = 0.12f
    const val SwitchColoredFillGradientDirection = "top-to-bottom"
    const val SwitchColoredFillGradientTailOpacityDefault = 0f
    const val SwitchColoredFillGradientTailOpacityHover = 0.0001f
    const val SwitchColoredFillGradientTailOpacityPressed = 0.0001f
    const val SwitchInnerShadowX = 0f
    const val SwitchInnerShadowY = -1f
    const val SwitchInnerShadowPressedY = 1f
    const val SwitchInnerShadowBlur = 1f
    const val SwitchInnerShadowColorRole = "fx-control-inner"
    const val SwitchFocusWidth = 2f
    const val SwitchFocusOffset = 2f
    const val SwitchFocusNeutralRole = "label-primary"
    const val SwitchFocusAccentRole = "border-focus"
    const val SwitchFocusDangerRole = "label-danger"
    const val SwitchCutoutViewBox = 8f
    const val SwitchCutoutDiameterRatio = 0.5f
    const val SwitchCutoutOnWindingRule = "EVENODD"
    const val SwitchCutoutOnData = "M 7.635610517625218 0.09004448477756646 C 7.983656103329632 0.2757832909707034 8.10328593643757 0.6877623968927002 7.902811901013137 1.0102255870284567 L 3.799476721347746 7.610456581436975 C 3.4971543396331435 8.09674358769225 2.755387473545853 8.135316874720674 2.396231818043499 7.683424404152019 L 0.14168859926511418 4.84674109766281 C -0.09647133042804071 4.54708645671381 -0.027348674390513195 4.125292176841569 0.2960784184531714 3.9046376557352764 C 0.6195054679489442 3.6839828133348624 1.0747617100265714 3.7480247640656943 1.3129216397197263 4.047679405014694 L 3.0091021078268905 6.181826769133788 L 6.64242871067445 0.33760590255856143 C 6.842902746098884 0.015142692341922448 7.287565625487393 -0.09569428125380533 7.635610517625218 0.09004448477756646 Z"
    const val SwitchCutoutOffWindingRule = "NONZERO"
    const val SwitchCutoutOffData = "M 6.9128887406063635 0.1495871834623516 C 7.174744708699412 -0.06398525199944971 7.560755252477094 -0.048922332108651434 7.804838861833421 0.19516127724767568 C 8.048922471189748 0.4392448866040028 8.063985391080546 0.8252554502504135 7.8504129556187445 1.0871114183434614 L 7.804838861833421 1.1378939799899654 L 4.942785772115067 3.999946910758495 L 7.804838861833421 6.862000000476849 L 7.8504129556187445 6.912782562123353 C 8.063985391080546 7.174638530216401 8.048922471189748 7.560649073994084 7.804838861833421 7.804732683350411 C 7.560755252477094 8.04881629270674 7.174744708699412 8.063879212597536 6.9128887406063635 7.850306777135735 L 6.862106178959859 7.804732683350411 L 4.000053089241505 4.9426795936320564 L 1.1379998405733256 7.804732683350411 C 0.8776435839466081 8.065088939977128 0.45562345406393767 8.065088939977128 0.19526719743722018 7.804732683350411 C -0.06508905918949734 7.5443764267236935 -0.06508905918949734 7.122356257103567 0.19526719743722018 6.862000000476849 L 3.057320406367943 3.999946910758495 L 0.19526719743722018 1.1378939799899654 L 0.14969310365189606 1.0871114183434614 C -0.06387933180990524 0.8252554502504135 -0.04881641191910693 0.4392448866040028 0.19526719743722018 0.19516127724767568 C 0.4393508067935473 -0.048922332108651434 0.8253613108337736 -0.06398525199944971 1.0872172789268215 0.1495871834623516 L 1.1379998405733256 0.19516127724767568 L 4.000053089241505 3.0572142278849332 L 6.862106178959859 0.19516127724767568 L 6.9128887406063635 0.1495871834623516 Z"
    const val SwitchCutoutHideOnColoredPressed = true
    const val BadgeHeight = 20f
    const val BadgeRadius = 9999f
    const val BadgePaddingX = 8f
    const val BadgePaddingY = 4f
    const val BadgeGap = 4f
    const val BadgeIconSize = 12f
    const val BadgeFontSize = 12f
    const val BadgeLineHeight = 12f
    const val BadgeFontWeight = 500f
    const val BadgeLetterSpacing = 0f
    const val BadgeDisabledFillRole = "badge-base-disabled-fill"
    const val BadgeDisabledLabelRole = "badge-base-disabled-label"
    val BadgeDefaultColor = LabBadgeColor.Blue
    val SelectionTINY = LabSelectionMetrics(16f, 24f, 8f, 16f, 24f, 400f, -0.25f, 4f, 8f, 1.5f, 7f, 0f, 0f, 4f)
    val SelectionS = LabSelectionMetrics(12f, 24f, 8f, 16f, 24f, 400f, -0.25f, 4f, 6f, 1.5f, 5f, 3f, 3f, 0f)
    val SelectionM = LabSelectionMetrics(16f, 24f, 8f, 16f, 24f, 400f, -0.25f, 4f, 8f, 1.5f, 7f, 4f, 4f, 0f)
    val SelectionL = LabSelectionMetrics(20f, 20f, 12f, 20f, 20f, 500f, -0.33f, 6f, 10f, 2f, 9f, 6f, 5f, 0f)
    const val SelectionRolesLabel = "label-primary"
    const val SelectionRolesDisabledLabel = "label-quaternary"
    const val SelectionRolesUncheckedFill = "fill-secondary"
    const val SelectionRolesUncheckedHoverFill = "fill-primary"
    const val SelectionRolesUncheckedStroke = "border-base"
    const val SelectionRolesDisabledFill = "fill-tertiary"
    const val SelectionRolesAccent = "fill-accent"
    const val SelectionRolesNeutral = "bg-inverted"
    const val SelectionRolesDanger = "fill-danger"
    const val SelectionRolesGlyph = "label-static-light-primary"
    const val SelectionRolesDisabledGlyph = "control-bg"
    const val SelectionRolesFocusAccent = "fx-focus-ring-brand"
    const val SelectionRolesFocusNeutral = "fx-focus-ring-neutral"
    const val SelectionRolesFocusDanger = "fx-focus-ring-danger"
    const val SelectionRolesNeutralGlyph = "label-inverted-primary"
    const val SelectionFillHighlight = 0.2f
    const val SelectionFillHoverHighlight = 0.32f
    const val SelectionFocusWidth = 2f
    const val SelectionFocusOffset = 2f
    const val SelectionFocusTinyCheckboxOffset = 0f
    const val SelectionFocusTinyRadioOffset = -2f
    const val SelectionCheckboxInnerShadowX = 0f
    const val SelectionCheckboxInnerShadowY = -1f
    const val SelectionCheckboxInnerShadowBlur = 1f
    const val SelectionCheckboxInnerShadowColorRole = "fx-control-inner"
    const val SelectionCheckboxGlyphViewBox = 8f
    const val SelectionCheckboxGlyphWindingRule = "EVENODD"
    const val SelectionCheckboxGlyphData = "M 7.635610517625218 0.09004448477756646 C 7.983656103329632 0.2757832909707034 8.10328593643757 0.6877623968927002 7.902811901013137 1.0102255870284567 L 3.799476721347746 7.610456581436975 C 3.4971543396331435 8.09674358769225 2.755387473545853 8.135316874720674 2.396231818043499 7.683424404152019 L 0.14168859926511418 4.84674109766281 C -0.09647133042804071 4.54708645671381 -0.027348674390513195 4.125292176841569 0.2960784184531714 3.9046376557352764 C 0.6195054679489442 3.6839828133348624 1.0747617100265714 3.7480247640656943 1.3129216397197263 4.047679405014694 L 3.0091021078268905 6.181826769133788 L 6.64242871067445 0.33760590255856143 C 6.842902746098884 0.015142692341922448 7.287565625487393 -0.09569428125380533 7.635610517625218 0.09004448477756646 Z"
    const val SelectionCheckboxTinyDisabledNeutralGlyphRole = "label-static-dark-quaternary"
    const val SelectionChoiceboxPreferredWidth = 283.5f
    const val SelectionChoiceboxRadius = 12f
    const val SelectionChoiceboxPadding = 16f
    const val SelectionChoiceboxCardHeight = 104f
    const val SelectionChoiceboxRowHeight = 56f
    const val SelectionChoiceboxRowWrapWidth = 224f
    const val SelectionChoiceboxIconSize = 24f
    const val SelectionChoiceboxCardContentGap = 24f
    const val SelectionChoiceboxRowContentGap = 8f
    const val SelectionChoiceboxHeaderGap = 24f
    const val SelectionChoiceboxStrokeWidth = 1f
    const val SelectionChoiceboxSelectedStrokeWidth = 2f
    const val SelectionChoiceboxStrokeRole = "border-base"
    const val SelectionChoiceboxSelectedStrokeRole = "label-brand-primary"
    const val SelectionChoiceboxHoverFillRole = "fill-quaternary"
    const val SelectionChoiceboxIconRole = "label-brand-primary"
    const val SelectionChoiceboxDescriptionRole = "label-secondary"
    const val SelectionChoiceboxFontSize = 16f
    const val SelectionChoiceboxLineHeight = 24f
    const val SelectionChoiceboxFontWeight = 500f
    const val SelectionChoiceboxLetterSpacing = 0f
    val KbdS = LabKbdMetrics(16f, 4f, 2f, 2f, 12f, 12f, 1f)
    val KbdL = LabKbdMetrics(24f, 6f, 4f, 0f, 16f, 24f, 2f)
    const val KbdFontWeight = 500f
    const val KbdLetterSpacing = 0f
    const val KbdGap = 2f
    const val KbdStrokeWidth = 1f
    const val KbdLabelRole = "label-secondary"
    const val KbdBorderRole = "border-base"
    const val KbdBottomBorderRole = "border-soft"
    const val KbdFirstFillRole = "fill-tertiary"
    const val KbdRemainingFillRole = "fill-quaternary"
    const val KbdFillEndRole = "fill-none"
    val LoaderS = LabLoaderMetrics(16f)
    val LoaderM = LabLoaderMetrics(24f)
    val LoaderL = LabLoaderMetrics(48f)
    const val LoaderColorRole = "label-primary"
    const val LoaderViewBox = 24f
    const val LoaderPeriodMs = 800f
    const val LoaderSegmentX = 11f
    const val LoaderSegmentY = 2f
    const val LoaderSegmentWidth = 2f
    const val LoaderSegmentHeight = 7f
    const val LoaderSegmentRadius = 1f
    val LoaderSpokeOpacity = listOf(0.05f, 0.1f, 0.2f, 0.4f, 0.6f, 0.8f, 1f, 0.02f)
    const val LoaderDeterminateMediumRingRadius = 9f
    const val LoaderDeterminateMediumStroke = 2f
    const val LoaderDeterminateMediumSectorRadius = 6f
    const val LoaderDeterminateMediumSecondaryRole = "label-secondary"
    const val LoaderDeterminateMediumGradientFromDegrees = 0f
    const val LoaderDeterminateMediumGradientPrimaryStop = 0.75f
    const val LoaderDeterminateMediumGradientSecondaryStop = 1f
    const val LoaderDeterminateLargeRingRadius = 9f
    const val LoaderDeterminateLargeStroke = 2f
    const val LoaderDeterminateLargeTrackRole = "label-quaternary"
    const val LoaderDeterminateLargeCap = "round"
    val ProgressS = LabProgressMetrics(2f, 64f, 4f)
    val ProgressM = LabProgressMetrics(4f, 96f, 4f)
    val ProgressL = LabProgressMetrics(8f, 128f, 4f)
    const val ProgressActiveRole = "label-brand-primary"
    const val ProgressTrackRole = "label-brand-quaternary"
    const val ProgressRadius = 4f
    const val ProgressCircularCap = "round"
    const val ProgressCircularFontSize = 16f
    const val ProgressCircularLineHeight = 24f
    const val ProgressCircularFontWeight = 500f
    const val ProgressCircularLetterSpacing = 0f
    const val ProgressCircularLabelRole = "label-primary"
    const val ProgressUnknownPeriodMs = 1200f
    const val ProgressUnknownFraction = 0.25f
    val ChipS = LabChipMetrics(28f, 9999f, 8f, 8f, 4f, 14f, 12f, 500f, 0f, 12f, 12f, 11f)
    val ChipM = LabChipMetrics(40f, 12f, 12f, 8f, 8f, 16f, 24f, 500f, 0f, 16f, 24f, 18f)
    const val ChipSharpRadius = 4f
    const val ChipStrokeWidth = 1f
    const val ChipRolesLabel = "label-primary"
    const val ChipRolesClose = "label-secondary"
    const val ChipRolesBorder = "border-base"
    const val ChipRolesSelected = "fill-tertiary"
    const val ChipRolesHover = "fill-quaternary"
    const val ChipRolesDisabledSelected = "fill-quaternary"
    const val ChipRolesDisabledLabel = "label-quaternary"
    const val ChipRolesActiveFill = "fill-accent"
    const val ChipRolesActiveTint = "fill-brand-primary"
    const val ChipRolesActiveLabel = "label-brand-primary"
    const val ChipRolesActiveSelectedLabel = "label-static-light-primary"
    const val ChipRolesSkeleton = "fx-skeleton-base"
    const val ChipRolesGlow = "fx-glow-inverted"
    const val ChipRolesFocus = "fx-focus-ring-neutral"
    const val ChipRolesHighlight = "bg-static-light"
    const val ChipActiveTintOpacity = 0.12f
    const val ChipActiveHighlightOpacity = 0.2f
    const val ChipDisabledLeadingOpacity = 0.24f
    const val ChipSkeletonRadius = 4f
    const val ChipSkeletonAuthoredMediumCloseSize = 16f
    const val ChipSkeletonRoundedSmallRadius = 9999f
    const val ChipGlowDiameter = 96f
    const val ChipGlowBlur = 36f
    const val ChipGlowOpacity = 0.2f
    const val ChipGlowCenterOffset = 32.5f
    const val ChipGlowSelectedCenterOffset = 45.5f
    const val ChipFocusWidth = 2f
    const val ChipFocusOffset = 2f
    const val ChipCloseSViewBox = 12f
    const val ChipCloseSX = 2.7001953125f
    const val ChipCloseSY = 2.7001953125f
    // Shared contour: transform the canvas, never mutate this path.
    val ChipCloseSPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(5.575625896453857f, 0.17573624849319458f)
        cubicTo(5.809925898909569f, -0.058563753962516785f, 6.189975872635841f, -0.058528751134872437f, 6.424275875091553f, 0.17573624849319458f)
        cubicTo(6.6585258692502975f, 0.4100562483072281f, 6.658575877547264f, 0.7900763750076294f, 6.424275875091553f, 1.0243663787841797f)
        lineTo(4.14837646484375f, 3.299776077270508f)
        lineTo(6.424275875091553f, 5.575625896453857f)
        cubicTo(6.6585258692502975f, 5.809975892305374f, 6.658575877547264f, 6.189975872635841f, 6.424275875091553f, 6.424275875091553f)
        cubicTo(6.189975872635841f, 6.658575877547264f, 5.809975892305374f, 6.6585258692502975f, 5.575625896453857f, 6.424275875091553f)
        lineTo(3.299776077270508f, 4.14837646484375f)
        lineTo(1.0243663787841797f, 6.424275875091553f)
        cubicTo(0.7900763750076294f, 6.658575877547264f, 0.4100562483072281f, 6.6585258692502975f, 0.17573624849319458f, 6.424275875091553f)
        cubicTo(-0.058528751134872437f, 6.189975872635841f, -0.058563753962516785f, 5.809925898909569f, 0.17573624849319458f, 5.575625896453857f)
        lineTo(2.4511260986328125f, 3.299776077270508f)
        lineTo(0.17573624849319458f, 1.0243663787841797f)
        cubicTo(-0.058578744530677795f, 0.7900513857603073f, -0.058578744530677795f, 0.41005124151706696f, 0.17573624849319458f, 0.17573624849319458f)
        cubicTo(0.41005124151706696f, -0.058578744530677795f, 0.7900513857603073f, -0.058578744530677795f, 1.0243663787841797f, 0.17573624849319458f)
        lineTo(3.299776077270508f, 2.4511260986328125f)
        lineTo(5.575625896453857f, 0.17573624849319458f)
        close()
    } }
    const val ChipCloseMViewBox = 24f
    const val ChipCloseMX = 5.7001953125f
    const val ChipCloseMY = 5.7001953125f
    // Shared contour: transform the canvas, never mutate this path.
    val ChipCloseMPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(11.064403533935547f, 0.26360249519348145f)
        cubicTo(11.4159035384655f, -0.08744749426841736f, 11.985503435134888f, -0.0876375138759613f, 12.336803436279297f, 0.26360249519348145f)
        cubicTo(12.688003450632095f, 0.6151024997234344f, 12.688203424215317f, 1.1856723725795746f, 12.336803436279297f, 1.5370423793792725f)
        lineTo(7.573203086853027f, 6.2997026443481445f)
        lineTo(12.336803436279297f, 11.064403533935547f)
        cubicTo(12.688003450632095f, 11.4159035384655f, 12.688203424215317f, 11.985503435134888f, 12.336803436279297f, 12.336803436279297f)
        cubicTo(11.985503435134888f, 12.688203424215317f, 11.4159035384655f, 12.688003450632095f, 11.064403533935547f, 12.336803436279297f)
        lineTo(6.2997026443481445f, 7.573203086853027f)
        lineTo(1.5370423793792725f, 12.336803436279297f)
        cubicTo(1.1856723725795746f, 12.688203424215317f, 0.6151024997234344f, 12.688003450632095f, 0.26360249519348145f, 12.336803436279297f)
        cubicTo(-0.0876375138759613f, 11.985503435134888f, -0.08744749426841736f, 11.4159035384655f, 0.26360249519348145f, 11.064403533935547f)
        lineTo(5.0273027420043945f, 6.2997026443481445f)
        lineTo(0.26360249519348145f, 1.5370423793792725f)
        cubicTo(-0.08786749839782715f, 1.1855623722076416f, -0.08786749839782715f, 0.61507248878479f, 0.26360249519348145f, 0.26360249519348145f)
        cubicTo(0.61507248878479f, -0.08786749839782715f, 1.1855623722076416f, -0.08786749839782715f, 1.5370423793792725f, 0.26360249519348145f)
        lineTo(6.2997026443481445f, 5.0273027420043945f)
        lineTo(11.064403533935547f, 0.26360249519348145f)
        close()
    } }
    val TabsS = LabTabsMetrics(36f, 10f, 8f, 6f, 14f, 20f, 500f, 0f, 16f, 20f, 15f)
    val TabsM = LabTabsMetrics(48f, 12f, 12f, 8f, 16f, 24f, 500f, 0f, 20f, 24f, 18f)
    val TabsL = LabTabsMetrics(56f, 12f, 16f, 8f, 16f, 24f, 500f, 0f, 20f, 24f, 18f)
    const val TabsListRadius = 16f
    const val TabsListPadding = 4f
    const val TabsListFourHorizontalPadding = 2f
    const val TabsListSeparatorInset = 8f
    const val TabsStrokeWidth = 1f
    val TabsActiveShadow get() = LabShadows.xs
    const val TabsRolesLabel = "label-primary"
    const val TabsRolesInactiveLabel = "label-secondary"
    const val TabsRolesDisabledLabel = "label-quaternary"
    const val TabsRolesTrack = "fill-quaternary"
    const val TabsRolesHover = "fill-quaternary"
    const val TabsRolesActiveFill = "control-bg"
    const val TabsRolesBorder = "border-base"
    const val TabsRolesIndicator = "border-strong"
    const val TabsFocusWidth = 2f
    const val TabsFocusOffset = 2f
    const val TabsUnderlinedBottomIconOnlySize = 20f
    val BreadcrumbS = LabBreadcrumbMetrics(12f, 12f, 18f, 14f, 6f)
    val BreadcrumbM = LabBreadcrumbMetrics(14f, 12f, 20f, 16f, 8f)
    val BreadcrumbL = LabBreadcrumbMetrics(16f, 16f, 24f, 20f, 10f)
    const val BreadcrumbFontWeight = 500f
    const val BreadcrumbLetterSpacing = 0f
    const val BreadcrumbDefaultMaxItems = 4f
    const val BreadcrumbRolesLabel = "label-secondary"
    const val BreadcrumbRolesCurrent = "label-primary"
    const val BreadcrumbRolesHover = "label-primary"
    const val BreadcrumbRolesFocus = "border-focus"
    const val BreadcrumbGlyphsChevronViewBox = 16f
    const val BreadcrumbGlyphsChevronX = 5.734375f
    const val BreadcrumbGlyphsChevronY = 3.3919270038604736f
    // Shared contour: transform the canvas, never mutate this path.
    val BreadcrumbGlyphsChevronPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(0.234521f, 0.234133f)
        cubicTo(0.527434f, -0.0586204f, 0.990701f, -0.0768203f, 1.30483f, 0.179446f)
        lineTo(1.36537f, 0.234133f)
        lineTo(4.4253f, 3.29406f)
        cubicTo(4.5479f, 3.41666f, 4.6747f, 3.54226f, 4.7729f, 3.65799f)
        cubicTo(4.87717f, 3.78079f, 4.9955f, 3.94413f, 5.0659f, 4.16059f)
        cubicTo(5.16157f, 4.45513f, 5.16163f, 4.77293f, 5.0659f, 5.06746f)
        lineTo(5.0379f, 5.14626f)
        cubicTo(4.96663f, 5.32406f, 4.86417f, 5.46266f, 4.7729f, 5.57006f)
        cubicTo(4.6747f, 5.68573f, 4.54783f, 5.81139f, 4.4253f, 5.93399f)
        lineTo(1.36537f, 8.99393f)
        lineTo(1.30483f, 9.04859f)
        cubicTo(0.990701f, 9.30473f, 0.527381f, 9.28659f, 0.234521f, 8.99393f)
        cubicTo(-0.0778258f, 8.68153f, -0.0777191f, 8.17479f, 0.234521f, 7.86239f)
        lineTo(3.29443f, 4.80246f)
        cubicTo(3.3615f, 4.73539f, 3.41423f, 4.68219f, 3.4591f, 4.63579f)
        cubicTo(3.46623f, 4.62846f, 3.47297f, 4.62099f, 3.4793f, 4.61433f)
        cubicTo(3.47283f, 4.60753f, 3.46643f, 4.59973f, 3.4591f, 4.59219f)
        cubicTo(3.41417f, 4.54579f, 3.36157f, 4.49273f, 3.29443f, 4.42553f)
        lineTo(0.234521f, 1.36564f)
        lineTo(0.179181f, 1.30509f)
        cubicTo(-0.0771456f, 0.99094f, -0.0582458f, 0.527066f, 0.234521f, 0.234133f)
        close()
    } }
    const val BreadcrumbGlyphsEllipsisViewBox = 16f
    const val BreadcrumbGlyphsEllipsisX = 2.2662761211395264f
    const val BreadcrumbGlyphsEllipsisY = 6.93359375f
    // Shared contour: transform the canvas, never mutate this path.
    val BreadcrumbGlyphsEllipsisPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(1.06667f, 2.13333f)
        cubicTo(1.65577f, 2.13333f, 2.13333f, 1.6558f, 2.13333f, 1.06667f)
        cubicTo(2.13333f, 0.4776f, 1.65577f, 0f, 1.06667f, 0f)
        cubicTo(0.477567f, 0f, 0f, 0.4776f, 0f, 1.06667f)
        cubicTo(0f, 1.6558f, 0.477567f, 2.13333f, 1.06667f, 2.13333f)
        close()
        moveTo(5.73333f, 2.13333f)
        cubicTo(6.32247f, 2.13333f, 6.8f, 1.6558f, 6.8f, 1.06667f)
        cubicTo(6.8f, 0.4776f, 6.32247f, 0f, 5.73333f, 0f)
        cubicTo(5.1442f, 0f, 4.66667f, 0.4776f, 4.66667f, 1.06667f)
        cubicTo(4.66667f, 1.6558f, 5.1442f, 2.13333f, 5.73333f, 2.13333f)
        close()
        moveTo(10.4f, 2.13333f)
        cubicTo(10.9891f, 2.13333f, 11.4667f, 1.6558f, 11.4667f, 1.06667f)
        cubicTo(11.4667f, 0.4776f, 10.9891f, 0f, 10.4f, 0f)
        cubicTo(9.81087f, 0f, 9.33333f, 0.4776f, 9.33333f, 1.06667f)
        cubicTo(9.33333f, 1.6558f, 9.81087f, 2.13333f, 10.4f, 2.13333f)
        close()
    } }
    const val PaginationGap = 8f
    const val PaginationControl = 40f
    const val PaginationRadius = 12f
    const val PaginationPadding = 12f
    const val PaginationFontSize = 16f
    const val PaginationLineHeight = 24f
    const val PaginationFontWeight = 500f
    const val PaginationStroke = 1f
    const val PaginationIcon = 16f
    const val PaginationDefaultSiblingCount = 1f
    const val PaginationMaxSiblingCount = 4f
    const val PaginationRolesLabel = "label-primary"
    const val PaginationRolesChevron = "label-secondary"
    const val PaginationRolesBorder = "border-base"
    const val PaginationRolesActive = "bg-tertiary"
    const val PaginationRolesHover = "fill-quaternary"
    const val PaginationRolesDisabled = "label-tertiary"
    const val PaginationRolesFocus = "border-focus"
    const val PaginationGlyphsChevronViewBox = 16f
    const val PaginationGlyphsChevronX = 5.127604007720947f
    const val PaginationGlyphsChevronY = 3.3919270038604736f
    // Shared contour: transform the canvas, never mutate this path.
    val PaginationGlyphsChevronPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(4.90313f, 0.234133f)
        cubicTo(4.61026f, -0.0586204f, 4.14699f, -0.0768203f, 3.83286f, 0.179446f)
        lineTo(3.77226f, 0.234133f)
        lineTo(0.712394f, 3.29406f)
        cubicTo(0.589734f, 3.41666f, 0.462974f, 3.54226f, 0.364734f, 3.65799f)
        cubicTo(0.260468f, 3.78079f, 0.142141f, 3.94413f, 0.0717675f, 4.16059f)
        cubicTo(-0.0239125f, 4.45513f, -0.0239325f, 4.77293f, 0.0717675f, 5.06746f)
        lineTo(0.099761f, 5.14626f)
        cubicTo(0.171014f, 5.32406f, 0.273528f, 5.46266f, 0.364734f, 5.57006f)
        cubicTo(0.462954f, 5.68573f, 0.589808f, 5.81139f, 0.712394f, 5.93399f)
        lineTo(3.77226f, 8.99393f)
        lineTo(3.83286f, 9.04859f)
        cubicTo(4.14699f, 9.30473f, 4.61026f, 9.28659f, 4.90313f, 8.99393f)
        cubicTo(5.21553f, 8.68153f, 5.21539f, 8.17479f, 4.90313f, 7.86239f)
        lineTo(1.84326f, 4.80246f)
        cubicTo(1.77619f, 4.73539f, 1.72346f, 4.68219f, 1.67853f, 4.63579f)
        cubicTo(1.67139f, 4.62846f, 1.66473f, 4.62099f, 1.65833f, 4.61433f)
        cubicTo(1.66486f, 4.60753f, 1.67126f, 4.59973f, 1.67853f, 4.59219f)
        cubicTo(1.72346f, 4.54579f, 1.77606f, 4.49273f, 1.84326f, 4.42553f)
        lineTo(4.90313f, 1.36564f)
        lineTo(4.95846f, 1.30509f)
        cubicTo(5.21479f, 0.99094f, 5.19593f, 0.527066f, 4.90313f, 0.234133f)
        close()
    } }
    const val PaginationGlyphsEllipsisDiameter = 3f
    const val PaginationGlyphsEllipsisGap = 2f
    const val PaginationGlyphsEllipsisOffsetY = 13f
    const val PaginationCompactDot = 8f
    const val PaginationCompactRecedingDot = 6f
    const val PaginationCompactGap = 8f
    const val PaginationCompactPadding = 8f
    const val PaginationCompactHeight = 24f
    const val PaginationCompactTrack = 20f
    const val PaginationCompactVisiblePages = 5f
    const val PaginationCompactInactiveOpacity = 0.08f
    const val PaginationCompactAmbientInactiveOpacity = 0.24f
    const val PaginationCompactColorRole = "label-brand-primary"
    const val PaginationCompactAmbientColorRole = "label-primary"
    val PaginationCompactMaterial get() = LabMaterials.base
    const val PaginationCompactRadius = 9999f
    const val PaginationFocusWidth = 2f
    const val PaginationFocusOffset = 2f
    val AccordionS = LabAccordionMetrics(12f, 12f, 8f, 6f, 14f, 20f, 14f)
    val AccordionM = LabAccordionMetrics(16f, 16f, 12f, 8f, 16f, 24f, 16f)
    val AccordionL = LabAccordionMetrics(20f, 20f, 14f, 10f, 18f, 28f, 18f)
    const val AccordionFontFamily = "Geist"
    const val AccordionTitleWeight = 500f
    const val AccordionBodyWeight = 400f
    const val AccordionTitleTracking = 0f
    const val AccordionBodyTracking = -0.25f
    const val AccordionRolesLabel = "label-primary"
    const val AccordionRolesBody = "label-secondary"
    const val AccordionRolesHover = "fill-quaternary"
    const val AccordionRolesDisabled = "label-tertiary"
    const val AccordionRolesFocus = "border-focus"
    const val AccordionChevronViewBox = 16f
    const val AccordionChevronX = 3.3802082538604736f
    const val AccordionChevronY = 5.734375f
    // Shared contour: transform the canvas, never mutate this path.
    val AccordionChevronPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(8.99384f, 0.234521f)
        cubicTo(9.28658f, 0.527434f, 9.30478f, 0.990701f, 9.04851f, 1.30483f)
        lineTo(8.99384f, 1.36537f)
        lineTo(5.93391f, 4.4253f)
        cubicTo(5.81124f, 4.5479f, 5.68571f, 4.6747f, 5.56998f, 4.7729f)
        cubicTo(5.44718f, 4.87717f, 5.28378f, 4.9955f, 5.06738f, 5.0659f)
        cubicTo(4.77284f, 5.16157f, 4.45504f, 5.16163f, 4.16051f, 5.0659f)
        lineTo(4.08171f, 5.0379f)
        cubicTo(3.90384f, 4.96663f, 3.76531f, 4.86417f, 3.65791f, 4.7729f)
        cubicTo(3.54224f, 4.6747f, 3.41651f, 4.54783f, 3.29398f, 4.4253f)
        lineTo(0.234057f, 1.36537f)
        lineTo(0.179364f, 1.30483f)
        cubicTo(-0.0767561f, 0.990701f, -0.0586359f, 0.527381f, 0.234057f, 0.234521f)
        cubicTo(0.546417f, -0.0778258f, 1.05314f, -0.0777191f, 1.36556f, 0.234521f)
        lineTo(4.42544f, 3.29443f)
        cubicTo(4.49258f, 3.3615f, 4.54578f, 3.41423f, 4.59211f, 3.4591f)
        cubicTo(4.59951f, 3.46623f, 4.60698f, 3.47297f, 4.61364f, 3.4793f)
        cubicTo(4.62038f, 3.47283f, 4.62818f, 3.46643f, 4.63578f, 3.4591f)
        cubicTo(4.68211f, 3.41417f, 4.73524f, 3.36157f, 4.80244f, 3.29443f)
        lineTo(7.86231f, 0.234521f)
        lineTo(7.92284f, 0.179181f)
        cubicTo(8.23705f, -0.0771456f, 8.70091f, -0.0582458f, 8.99384f, 0.234521f)
        close()
    } }
    const val SegmentedPadding = 2f
    const val SegmentedControlHeight = 36f
    const val SegmentedControlPadding = 12f
    const val SegmentedGap = 4f
    const val SegmentedIconSize = 12f
    const val SegmentedIconOnlySize = 20f
    const val SegmentedIconOnlyPadding = 8f
    const val SegmentedSeparatorInset = 8f
    const val SegmentedStrokeWidth = 1f
    val SegmentedActiveShadow get() = LabShadows.xs
    const val SegmentedShapesRoundedTrackRadius = 9999f
    const val SegmentedShapesRoundedControlRadius = 9999f
    const val SegmentedShapesRegularTrackRadius = 12f
    const val SegmentedShapesRegularControlRadius = 10f
    const val SegmentedShapesSharpTrackRadius = 0f
    const val SegmentedShapesSharpControlRadius = 4f
    const val SegmentedRolesLabel = "label-primary"
    const val SegmentedRolesInactiveLabel = "label-primary"
    const val SegmentedRolesDisabledLabel = "label-tertiary"
    const val SegmentedRolesTrack = "fill-quaternary"
    const val SegmentedRolesHover = "fill-quaternary"
    const val SegmentedRolesActiveFill = "control-bg"
    const val SegmentedRolesBorder = "border-base"
    const val SegmentedRolesFocus = "border-focus"
    const val SegmentedFocusWidth = 2f
    const val SegmentedFocusInset = 2f
    const val SegmentedFontSize = 14f
    const val SegmentedLineHeight = 12f
    const val SegmentedFontWeight = 500f
    const val SegmentedLetterSpacing = 0f
    val SelectS = LabSelectMetrics(32f, 9999f, 12f, 8f, 8f, 8f, 16f, 14f, 12f, 500f, 0f)
    val SelectM = LabSelectMetrics(48f, 12f, 16f, 12f, 12f, 12f, 16f, 16f, 24f, 400f, -0.25f)
    val SelectL = LabSelectMetrics(56f, 16f, 16f, 16f, 16f, 12f, 20f, 16f, 24f, 400f, -0.25f)
    const val SelectLeadingGap = 8f
    const val SelectChevronViewBox = 16f
    const val SelectChevronX = 3.3802490234375f
    const val SelectChevronY = 5.734375f
    // Shared contour: transform the canvas, never mutate this path.
    val SelectChevronPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(8.99384f, 0.234521f)
        cubicTo(9.28658f, 0.527434f, 9.30478f, 0.990701f, 9.04851f, 1.30483f)
        lineTo(8.99384f, 1.36537f)
        lineTo(5.93391f, 4.4253f)
        cubicTo(5.81124f, 4.5479f, 5.68571f, 4.6747f, 5.56998f, 4.7729f)
        cubicTo(5.44718f, 4.87717f, 5.28378f, 4.9955f, 5.06738f, 5.0659f)
        cubicTo(4.77284f, 5.16157f, 4.45504f, 5.16163f, 4.16051f, 5.0659f)
        lineTo(4.08171f, 5.0379f)
        cubicTo(3.90384f, 4.96663f, 3.76531f, 4.86417f, 3.65791f, 4.7729f)
        cubicTo(3.54224f, 4.6747f, 3.41651f, 4.54783f, 3.29398f, 4.4253f)
        lineTo(0.234057f, 1.36537f)
        lineTo(0.179364f, 1.30483f)
        cubicTo(-0.0767561f, 0.990701f, -0.0586359f, 0.527381f, 0.234057f, 0.234521f)
        cubicTo(0.546417f, -0.0778258f, 1.05314f, -0.0777191f, 1.36556f, 0.234521f)
        lineTo(4.42544f, 3.29443f)
        cubicTo(4.49258f, 3.3615f, 4.54578f, 3.41423f, 4.59211f, 3.4591f)
        cubicTo(4.59951f, 3.46623f, 4.60698f, 3.47297f, 4.61364f, 3.4793f)
        cubicTo(4.62038f, 3.47283f, 4.62818f, 3.46643f, 4.63578f, 3.4591f)
        cubicTo(4.68211f, 3.41417f, 4.73524f, 3.36157f, 4.80244f, 3.29443f)
        lineTo(7.86231f, 0.234521f)
        lineTo(7.92284f, 0.179181f)
        cubicTo(8.23705f, -0.0771456f, 8.70091f, -0.0582458f, 8.99384f, 0.234521f)
        close()
    } }
    const val SelectStroke = 1f
    const val SelectMultipleHeight = 48f
    const val SelectMultipleRadius = 12f
    const val SelectMultiplePaddingStart = 10f
    const val SelectMultiplePaddingEnd = 32f
    const val SelectMultiplePaddingY = 10f
    const val SelectMultipleGap = 8f
    const val SelectMultiplePlaceholderStart = 20f
    const val SelectMultipleLabelStart = 20f
    const val SelectMultipleLabelFontSize = 12f
    const val SelectMultipleLabelLineHeight = 12f
    const val SelectMultipleLabelWeight = 500f
    const val SelectMultipleLabelOverhang = 8f
    const val SelectMultipleLabelGap = 4f
    const val SelectMultipleChevronEnd = 12f
    const val SelectMultipleShowLabel = true
    const val SelectMultipleHoverCenterX = 0.13548386378449973f
    const val SelectMultipleHoverCenterY = 0f
    const val SelectMultipleHoverRadiusX = 0.3662704874799413f
    const val SelectMultipleHoverRadiusY = 0.821945539573786f
    const val SelectRolesLabel = "label-primary"
    const val SelectRolesCaption = "label-secondary"
    const val SelectRolesPlaceholder = "label-tertiary"
    const val SelectRolesDisabled = "label-quaternary"
    const val SelectRolesBorder = "border-base"
    const val SelectRolesHover = "fill-quaternary"
    const val SelectRolesList = "bg-secondary"
    const val SelectRolesSelectedLabel = "label-brand-readable"
    const val SelectRolesFocus = "border-focus"
    val AvatarS = LabAvatarMetrics(24f, 10.5f, 9f, 6f, 1.5f)
    val AvatarM = LabAvatarMetrics(32f, 14f, 12f, 8f, 2f)
    val AvatarL = LabAvatarMetrics(48f, 21f, 18f, 12f, 3f)
    val AvatarDefaultColor = LabAvatarColor.Blue
    const val AvatarDefaultFallback = "initials"
    const val AvatarFontFamily = "Sunghyun Sans"
    const val AvatarLetterBoxHeightRatio = 0.9375f
    const val AvatarFontWeight = 800f
    const val AvatarLetterSpacing = 0f
    const val AvatarLetterRole = "label-static-light-primary"
    const val AvatarHighlightRole = "bg-static-light"
    const val AvatarHighlightAlpha = 0.5f
    const val AvatarStatusesOnlineRole = "label-info-primary"
    const val AvatarStatusesOnlineLabel = "В сети"
    const val AvatarStatusesOfflineRole = "label-quaternary"
    const val AvatarStatusesOfflineLabel = "Не в сети"
    const val AvatarStatusesAwayRole = "label-warning-primary"
    const val AvatarStatusesAwayLabel = "Нет на месте"
    const val AvatarStatusesDndRole = "label-danger-primary"
    const val AvatarStatusesDndLabel = "Не беспокоить"
    const val AlertPadding = 16f
    const val AlertRadius = 24f
    const val AlertIconSize = 24f
    const val AlertGap = 8f
    const val AlertCloseGap = 24f
    const val AlertStackInset = 24f
    const val AlertStackHeight = 8f
    const val AlertStrokeWidth = 1f
    val AlertMaterial get() = LabMaterials.elevated
    const val AlertTitleFontSize = 16f
    const val AlertTitleLineHeight = 24f
    const val AlertTitleFontWeight = 500f
    const val AlertTitleLetterSpacing = 0f
    const val AlertDescriptionFontSize = 16f
    const val AlertDescriptionLineHeight = 24f
    const val AlertDescriptionFontWeight = 400f
    const val AlertDescriptionLetterSpacing = -0.25f
    const val AlertIconViewBox = 24f
    const val AlertIconX = 1.5f
    const val AlertIconY = 1.5f
    // Shared contour: transform the canvas, never mutate this path.
    val AlertIconPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(10.492170333862305f, 13.396484375f)
        cubicTo(11.04157030582428f, 13.396584374997474f, 11.487070355229662f, 13.842284381389618f, 11.48727035522461f, 14.391584396362305f)
        cubicTo(11.487170355227136f, 14.94098436832428f, 11.04157030582428f, 15.386584417727136f, 10.492170333862305f, 15.38668441772461f)
        cubicTo(9.942670345306396f, 15.38668441772461f, 9.4970703125f, 14.941084384918213f, 9.4970703125f, 14.391584396362305f)
        cubicTo(9.497270312494948f, 13.84218442440033f, 9.942670345306396f, 13.396484375f, 10.492170333862305f, 13.396484375f)
        close()
        moveTo(10.482365608215332f, 5.703125f)
        cubicTo(10.884065598249435f, 5.7032449999969685f, 11.127966120839119f, 5.798914819955826f, 11.366166114807129f, 5.963874816894531f)
        cubicTo(11.60836611688137f, 6.131864815950394f, 11.743365786969662f, 6.371894478797913f, 11.722665786743164f, 6.636724472045898f)
        lineTo(11.468765258789062f, 11.649404525756836f)
        cubicTo(11.461165258660913f, 11.823804527521133f, 11.364365428686142f, 11.982905134558678f, 11.211865425109863f, 12.10350513458252f)
        lineTo(11.209965705871582f, 12.104504585266113f)
        lineTo(11.143566131591797f, 12.15140438079834f)
        lineTo(11.141565322875977f, 12.153305053710938f)
        lineTo(11.140565872192383f, 12.152304649353027f)
        cubicTo(10.9669658690691f, 12.264904648065567f, 10.68106560409069f, 12.350505010988854f, 10.482365608215332f, 12.350605010986328f)
        cubicTo(10.283265605568886f, 12.350505010988854f, 10.107866138219833f, 12.296304993331432f, 9.923766136169434f, 12.19820499420166f)
        lineTo(9.921865463256836f, 12.197304725646973f)
        lineTo(9.847665786743164f, 12.154304504394531f)
        lineTo(9.84566593170166f, 12.153305053710938f)
        cubicTo(9.6525659263134f, 12.027605056762695f, 9.528965851292014f, 11.847805067896843f, 9.520465850830078f, 11.648405075073242f)
        lineTo(9.260665893554688f, 6.635745048522949f)
        lineTo(9.259765625f, 6.633794784545898f)
        lineTo(9.259765625f, 6.535164833068848f)
        cubicTo(9.273965625092387f, 6.300594836473465f, 9.403265282511711f, 6.097654640674591f, 9.619065284729004f, 5.952154636383057f)
        cubicTo(9.859065279364586f, 5.790644630789757f, 10.084265619516373f, 5.703174999998737f, 10.482365608215332f, 5.703125f)
        close()
        moveTo(10.5f, 0f)
        cubicTo(16.298799991607666f, 0.00013000000035390258f, 20.999800000005052f, 4.701260089874268f, 21f, 10.5f)
        cubicTo(20.999900000002526f, 16.298799991607666f, 16.298799991607666f, 20.999900000002526f, 10.5f, 21f)
        cubicTo(4.701260089874268f, 20.999800000005052f, 0.00013000000035390258f, 16.298799991607666f, 0f, 10.5f)
        cubicTo(0.00019999999494757503f, 4.701300144195557f, 4.701300144195557f, 0.00019999999494757503f, 10.5f, 0f)
        close()
        moveTo(10.5f, 1.799799919128418f)
        cubicTo(5.695409774780273f, 1.7999999191233655f, 1.7999999191233655f, 5.695409774780273f, 1.799799919128418f, 10.5f)
        cubicTo(1.7999299191287719f, 15.30459976196289f, 5.695370197296143f, 19.199999127202318f, 10.5f, 19.200199127197266f)
        cubicTo(15.304699897766113f, 19.200099127199792f, 19.200099127199792f, 15.304699897766113f, 19.200199127197266f, 10.5f)
        cubicTo(19.199999127202318f, 5.695370197296143f, 15.30459976196289f, 1.7999299191287719f, 10.5f, 1.799799919128418f)
        close()
    } }
    const val AlertCloseViewBox = 24f
    const val AlertCloseX = 5.7001953125f
    const val AlertCloseY = 5.7001953125f
    // Shared contour: transform the canvas, never mutate this path.
    val AlertClosePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(11.064403533935547f, 0.26360249519348145f)
        cubicTo(11.4159035384655f, -0.08744749426841736f, 11.985503435134888f, -0.0876375138759613f, 12.336803436279297f, 0.26360249519348145f)
        cubicTo(12.688003450632095f, 0.6151024997234344f, 12.688203424215317f, 1.1856723725795746f, 12.336803436279297f, 1.5370423793792725f)
        lineTo(7.573203086853027f, 6.2997026443481445f)
        lineTo(12.336803436279297f, 11.064403533935547f)
        cubicTo(12.688003450632095f, 11.4159035384655f, 12.688203424215317f, 11.985503435134888f, 12.336803436279297f, 12.336803436279297f)
        cubicTo(11.985503435134888f, 12.688203424215317f, 11.4159035384655f, 12.688003450632095f, 11.064403533935547f, 12.336803436279297f)
        lineTo(6.2997026443481445f, 7.573203086853027f)
        lineTo(1.5370423793792725f, 12.336803436279297f)
        cubicTo(1.1856723725795746f, 12.688203424215317f, 0.6151024997234344f, 12.688003450632095f, 0.26360249519348145f, 12.336803436279297f)
        cubicTo(-0.0876375138759613f, 11.985503435134888f, -0.08744749426841736f, 11.4159035384655f, 0.26360249519348145f, 11.064403533935547f)
        lineTo(5.0273027420043945f, 6.2997026443481445f)
        lineTo(0.26360249519348145f, 1.5370423793792725f)
        cubicTo(-0.08786749839782715f, 1.1855623722076416f, -0.08786749839782715f, 0.61507248878479f, 0.26360249519348145f, 0.26360249519348145f)
        cubicTo(0.61507248878479f, -0.08786749839782715f, 1.1855623722076416f, -0.08786749839782715f, 1.5370423793792725f, 0.26360249519348145f)
        lineTo(6.2997026443481445f, 5.0273027420043945f)
        lineTo(11.064403533935547f, 0.26360249519348145f)
        close()
    } }
    const val AlertRolesLabel = "label-primary"
    const val AlertRolesDescription = "label-secondary"
    const val AlertRolesDanger = "label-danger"
    const val AlertRolesBorder = "border-base"
    const val TimelineDotSize = 12f
    const val TimelineDotOffset = 4f
    const val TimelineTrackGap = 8f
    const val TimelineContentGap = 36f
    const val TimelineTextGap = 4f
    const val TimelineItemPadding = 24f
    const val TimelineActiveStroke = 3f
    const val TimelineStroke = 2f
    const val TimelineTitleFontSize = 20f
    const val TimelineTitleLineHeight = 20f
    const val TimelineTitleFontWeight = 500f
    const val TimelineTitleLetterSpacing = -0.33f
    const val TimelineDescriptionFontSize = 16f
    const val TimelineDescriptionLineHeight = 24f
    const val TimelineDescriptionFontWeight = 400f
    const val TimelineDescriptionLetterSpacing = -0.25f
    const val TimelineCaptionFontSize = 12f
    const val TimelineCaptionLineHeight = 12f
    const val TimelineCaptionFontWeight = 500f
    const val TimelineCaptionLetterSpacing = 0f
    const val TimelineRolesActive = "label-brand-primary"
    const val TimelineRolesInactive = "label-quaternary"
    const val TimelineRolesLabel = "label-primary"
    const val TimelineRolesDescription = "label-secondary"
    const val TimelineHorizontalGap = 4f
    val TooltipS = LabTooltipMetrics(8f, 14f, 20f, 224f)
    val TooltipM = LabTooltipMetrics(12f, 16f, 24f, 288f)
    val TooltipL = LabTooltipMetrics(16f, 16f, 24f, 352f)
    const val TooltipRadius = 12f
    const val TooltipGap = 8f
    const val TooltipTailPadding = 12f
    const val TooltipBodyFontSize = 16f
    const val TooltipBodyLineHeight = 24f
    const val TooltipBodyFontWeight = 400f
    const val TooltipBodyLetterSpacing = -0.25f
    const val TooltipRolesNeutralSurface = "bg-tertiary"
    const val TooltipRolesNeutralLabel = "label-primary"
    const val TooltipRolesInvertedSurface = "bg-inverted"
    const val TooltipRolesInvertedLabel = "label-inverted-primary"
    const val TooltipRolesAccentSurface = "fill-accent"
    const val TooltipRolesAccentLabel = "label-on-accent"
    const val TooltipTailWidth = 28f
    const val TooltipTailChevronDepth = 8f
    const val TooltipTailBubbleDepth = 15f
    const val TooltipTailChevronViewBox = 28f
    const val TooltipTailChevronX = 0f
    const val TooltipTailChevronY = 0f
    // Shared contour: transform the canvas, never mutate this path.
    val TooltipTailChevronPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(3.789287f, 0.000002f)
        cubicTo(12.031398f, 0.000025f, 11.331396f, 8.000004f, 13.533168f, 8.000002f)
        cubicTo(15.734939f, 8f, 15.734939f, 0.000001f, 23.277048f, 0.000002f)
        cubicTo(30.819157f, 0.000002f, 27.066336f, 0.000002f, 27.066336f, 0.000002f)
        lineTo(0f, 0.000002f)
        cubicTo(0f, 0.000002f, 2.309478f, -0.000002f, 3.789287f, 0.000002f)
        close()
    } }
    const val TooltipTailBubbleViewBox = 28f
    const val TooltipTailBubbleX = 6f
    const val TooltipTailBubbleY = 0f
    // Shared contour: transform the canvas, never mutate this path.
    val TooltipTailBubblePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(13f, 7f)
        cubicTo(15.209139f, 7f, 17f, 8.790861f, 17f, 11f)
        cubicTo(17f, 13.209139f, 15.209139f, 15f, 13f, 15f)
        cubicTo(10.790861f, 15f, 9f, 13.209139f, 9f, 11f)
        cubicTo(9f, 8.790861f, 10.790861f, 7f, 13f, 7f)
        close()
        moveTo(12f, 0f)
        cubicTo(12f, 3.313709f, 9.313709f, 6f, 6f, 6f)
        cubicTo(2.686291f, 6f, 0f, 3.313709f, 0f, 0f)
        lineTo(12f, 0f)
        close()
    } }
    const val ChatBubblePartsMediaGap = 1f
    const val ChatBubblePartsMediaMaxQuantity = 4f
    const val ChatBubblePartsMediaInset = 4f
    const val ChatBubblePartsPlayDiameter = 48f
    const val ChatBubblePartsPlayHoverDiameter = 64f
    const val ChatBubblePartsPlayIcon = 20f
    const val ChatBubblePartsPlayHoverIcon = 32f
    const val ChatBubblePartsPlayLoader = 24f
    const val ChatBubblePartsVideoPadding = 8f
    const val ChatBubblePartsVideoGap = 8f
    const val ChatBubblePartsVideoTextGap = 2f
    const val ChatBubblePartsVideoRadius = 12f
    const val ChatBubblePartsVideoIcon = 20f
    const val ChatBubblePartsVideoTextFontSize = 12f
    const val ChatBubblePartsVideoTextLineHeight = 12f
    const val ChatBubblePartsVideoTextFontWeight = 500f
    const val ChatBubblePartsVideoTextLetterSpacing = 0f
    const val ChatBubblePartsProgressHeight = 2f
    const val ChatBubblePartsProgressActiveRole = "label-info-primary"
    const val ChatBubblePartsIconButtonDiameter = 44f
    const val ChatBubblePartsIconButtonIcon = 20f
    const val ChatBubblePartsIconButtonFillRole = "fill-accent"
    const val ChatBubblePartsIconButtonLabelRole = "label-on-accent"
    const val ChatBubblePartsIconButtonHighlightRole = "bg-static-light"
    const val ChatBubblePartsIconButtonHighlightOpacity = 0.2f
    const val ChatBubblePartsOverlayFillRole = "bg-static-dark"
    const val ChatBubblePartsOverlayOpacity = 0.2f
    const val ChatBubblePartsOverlayHoverOpacity = 0.32f
    const val ChatBubblePartsOverlayLabelRole = "label-static-light-primary"
    const val ChatBubblePartsOverlaySecondaryLabelRole = "label-static-light-secondary"
    const val ChatBubblePartsIconsPlayViewBox = 20f
    const val ChatBubblePartsIconsPlayX = 3.75f
    const val ChatBubblePartsIconsPlayY = 2.500407f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsPlayPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(2.170117f, 0.009616f)
        cubicTo(2.635752f, -0.040362f, 3.085899f, 0.110491f, 3.53487f, 0.322646f)
        cubicTo(3.987044f, 0.536375f, 4.538453f, 0.863905f, 5.220903f, 1.26763f)
        lineTo(10.535757f, 4.411208f)
        lineTo(11.459448f, 4.964529f)
        cubicTo(11.733588f, 5.133222f, 11.974021f, 5.288349f, 12.177368f, 5.435552f)
        cubicTo(12.581051f, 5.727883f, 12.933548f, 6.051741f, 13.12397f, 6.490049f)
        lineTo(13.172733f, 6.611269f)
        cubicTo(13.40193f, 7.223997f, 13.38592f, 7.907305f, 13.12397f, 8.510025f)
        lineTo(13.0451f, 8.66947f)
        cubicTo(12.844543f, 9.028995f, 12.5306f, 9.30876f, 12.177368f, 9.56452f)
        cubicTo(11.770601f, 9.858958f, 11.218354f, 10.185074f, 10.535757f, 10.588843f)
        lineTo(5.220903f, 13.732466f)
        cubicTo(4.538306f, 14.136235f, 3.987088f, 14.463706f, 3.53487f, 14.677404f)
        cubicTo(3.141916f, 14.863111f, 2.747912f, 15.001789f, 2.343671f, 14.999983f)
        lineTo(2.170117f, 14.98975f)
        cubicTo(1.529879f, 14.920749f, 0.944043f, 14.593957f, 0.540734f, 14.084392f)
        lineTo(0.462568f, 13.980101f)
        cubicTo(0.187326f, 13.591908f, 0.089662f, 13.117106f, 0.044462f, 12.612582f)
        cubicTo(-0.001018f, 12.104447f, -0.000005f, 11.451537f, 0.000003f, 10.643998f)
        lineTo(0.000003f, 4.356097f)
        cubicTo(0.000003f, 3.548543f, -0.001003f, 2.895627f, 0.044462f, 2.387499f)
        cubicTo(0.084007f, 1.945873f, 0.163444f, 1.52701f, 0.367188f, 1.169163f)
        lineTo(0.462568f, 1.019995f)
        cubicTo(0.841018f, 0.486276f, 1.410037f, 0.130303f, 2.042469f, 0.027254f)
        lineTo(2.170117f, 0.009616f)
        close()
    } }
    const val ChatBubblePartsIconsDownloadViewBox = 20f
    const val ChatBubblePartsIconsDownloadX = 1.386719f
    const val ChatBubblePartsIconsDownloadY = 1.245117f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsDownloadPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(9.307432f, 12.006022f)
        lineTo(9.307432f, 15.077273f)
        cubicTo(9.307432f, 15.089773f, 9.314766f, 15.100855f, 9.326183f, 15.105772f)
        cubicTo(9.337766f, 15.110605f, 9.351432f, 15.108104f, 9.360348f, 15.099271f)
        lineTo(10.437016f, 14.021771f)
        lineTo(10.489933f, 13.975439f)
        cubicTo(10.759766f, 13.755189f, 11.157683f, 13.771188f, 11.409516f, 14.022604f)
        cubicTo(11.661099f, 14.274271f, 11.676682f, 14.672188f, 11.456682f, 14.942188f)
        lineTo(11.409516f, 14.994271f)
        lineTo(9.106432f, 17.29894f)
        cubicTo(8.838099f, 17.56719f, 8.403266f, 17.567023f, 8.134766f, 17.29894f)
        lineTo(5.829249f, 14.994271f)
        cubicTo(5.561307f, 14.725771f, 5.561207f, 14.290938f, 5.829249f, 14.022604f)
        cubicTo(6.097674f, 13.754188f, 6.533191f, 13.754271f, 6.801741f, 14.022604f)
        lineTo(7.879182f, 15.099271f)
        cubicTo(7.888182f, 15.108104f, 7.901766f, 15.110605f, 7.913433f, 15.105772f)
        cubicTo(7.924766f, 15.100855f, 7.932099f, 15.089773f, 7.932099f, 15.077273f)
        lineTo(7.932099f, 12.006022f)
        lineTo(9.307432f, 12.006022f)
        close()
        moveTo(8.614117f, 0f)
        cubicTo(11.247534f, 0.000283f, 13.449533f, 1.861108f, 13.973783f, 4.800616f)
        cubicTo(13.976116f, 4.813483f, 13.986116f, 4.82355f, 13.999033f, 4.825841f)
        cubicTo(14.653533f, 4.942616f, 15.334283f, 5.200817f, 15.904949f, 5.6372f)
        cubicTo(16.673949f, 6.225342f, 17.226449f, 7.128625f, 17.226532f, 8.349625f)
        cubicTo(17.226532f, 9.464042f, 16.8297f, 10.353709f, 16.139283f, 10.970875f)
        lineTo(15.997699f, 11.090459f)
        cubicTo(15.242449f, 11.691709f, 14.248866f, 11.943208f, 13.237283f, 11.943375f)
        lineTo(9.370117f, 11.943375f)
        lineTo(9.370117f, 7.682292f)
        lineTo(9.369283f, 7.680625f)
        lineTo(9.366034f, 7.605792f)
        lineTo(9.35545f, 7.535792f)
        cubicTo(9.287367f, 7.191792f, 8.982867f, 6.932958f, 8.61895f, 6.932775f)
        cubicTo(8.2312f, 6.933325f, 7.911117f, 7.227875f, 7.872701f, 7.605792f)
        lineTo(7.872701f, 7.607458f)
        lineTo(7.870284f, 7.680625f)
        lineTo(7.870284f, 11.943375f)
        lineTo(4.650883f, 11.943375f)
        cubicTo(2.155425f, 11.943292f, 0.000008f, 10.176959f, 0f, 7.556959f)
        cubicTo(0.000092f, 6.236367f, 0.509625f, 5.176075f, 1.330567f, 4.427083f)
        cubicTo(2.026692f, 3.79225f, 2.920925f, 3.403383f, 3.862308f, 3.2373f)
        cubicTo(3.8728f, 3.23545f, 3.881825f, 3.228417f, 3.885908f, 3.218583f)
        cubicTo(4.559766f, 1.567208f, 6.183959f, 0f, 8.614117f, 0f)
        close()
    } }
    const val ChatBubblePartsIconsPauseViewBox = 20f
    const val ChatBubblePartsIconsPauseX = 5f
    const val ChatBubblePartsIconsPauseY = 4.333496f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsPausePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(2.000325f, 0f)
        cubicTo(2.700175f, 0f, 3.050525f, -0.000317f, 3.317867f, 0.135908f)
        cubicTo(3.553025f, 0.25575f, 3.744108f, 0.447633f, 3.863941f, 0.682783f)
        cubicTo(4.000025f, 0.950133f, 3.999858f, 1.300508f, 3.999858f, 2.000325f)
        lineTo(3.999858f, 9.333459f)
        cubicTo(3.999858f, 10.033459f, 4.000191f, 10.383708f, 3.863941f, 10.651041f)
        cubicTo(3.744108f, 10.886124f, 3.552942f, 11.077291f, 3.317867f, 11.197124f)
        cubicTo(3.050525f, 11.333291f, 2.700175f, 11.333042f, 2.000325f, 11.333042f)
        cubicTo(1.30045f, 11.333042f, 0.950142f, 11.333208f, 0.682784f, 11.197124f)
        cubicTo(0.447592f, 11.077291f, 0.25575f, 10.886208f, 0.135909f, 10.651041f)
        cubicTo(-0.000325f, 10.383708f, 0f, 10.033459f, 0f, 9.333459f)
        lineTo(0f, 2.000325f)
        cubicTo(0f, 1.300566f, -0.000158f, 0.950125f, 0.135909f, 0.682783f)
        cubicTo(0.25575f, 0.447575f, 0.447575f, 0.25575f, 0.682784f, 0.135908f)
        cubicTo(0.950125f, -0.000159f, 1.300567f, 0f, 2.000325f, 0f)
        close()
        moveTo(8.000496f, 0f)
        cubicTo(8.70033f, 0f, 9.050663f, -0.000317f, 9.317997f, 0.135908f)
        cubicTo(9.553163f, 0.25575f, 9.744247f, 0.447633f, 9.86408f, 0.682783f)
        cubicTo(10.000163f, 0.950133f, 9.999996f, 1.300508f, 9.999996f, 2.000325f)
        lineTo(9.999996f, 9.333459f)
        cubicTo(9.999996f, 10.033459f, 10.00033f, 10.383708f, 9.86408f, 10.651041f)
        cubicTo(9.744247f, 10.886124f, 9.55308f, 11.077291f, 9.317997f, 11.197124f)
        cubicTo(9.050663f, 11.333291f, 8.70033f, 11.333042f, 8.000496f, 11.333042f)
        cubicTo(7.30058f, 11.333042f, 6.950247f, 11.333208f, 6.682913f, 11.197124f)
        cubicTo(6.447747f, 11.077291f, 6.255913f, 10.886208f, 6.13608f, 10.651041f)
        cubicTo(5.99983f, 10.383708f, 6.000163f, 10.033459f, 6.000163f, 9.333459f)
        lineTo(6.000163f, 2.000325f)
        cubicTo(6.000163f, 1.300566f, 5.999996f, 0.950125f, 6.13608f, 0.682783f)
        cubicTo(6.255913f, 0.447575f, 6.447747f, 0.25575f, 6.682913f, 0.135908f)
        cubicTo(6.950247f, -0.000159f, 7.300663f, 0f, 8.000496f, 0f)
        close()
    } }
    const val ChatBubblePartsIconsDocumentViewBox = 20f
    const val ChatBubblePartsIconsDocumentX = 3.382975f
    const val ChatBubblePartsIconsDocumentY = 1.45752f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsDocumentPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(6.823741f, 0f)
        cubicTo(7.459241f, 0.000017f, 8.071075f, 0.243592f, 8.533492f, 0.679525f)
        lineTo(12.229824f, 4.164225f)
        cubicTo(12.867657f, 4.770025f, 13.230157f, 5.610384f, 13.23324f, 6.490075f)
        lineTo(13.23324f, 12.284375f)
        cubicTo(13.23324f, 13.010458f, 13.233158f, 13.58954f, 13.194991f, 14.05679f)
        cubicTo(13.155825f, 14.536207f, 13.074325f, 14.947374f, 12.882491f, 15.323874f)
        cubicTo(12.573575f, 15.930124f, 12.079991f, 16.422791f, 11.473824f, 16.731791f)
        cubicTo(11.097241f, 16.923624f, 10.686157f, 17.005874f, 10.20674f, 17.045124f)
        cubicTo(9.739407f, 17.083207f, 9.160241f, 17.083374f, 8.434241f, 17.083374f)
        lineTo(5.579408f, 17.083374f)
        cubicTo(4.852733f, 17.083374f, 3.4939f, 17.083207f, 3.026533f, 17.045124f)
        cubicTo(2.547125f, 17.005874f, 2.135958f, 16.923624f, 1.759442f, 16.731791f)
        cubicTo(1.153192f, 16.422791f, 0.6597f, 15.930124f, 0.35075f, 15.323874f)
        cubicTo(0.158933f, 14.947374f, 0.077417f, 14.536207f, 0.03825f, 14.05679f)
        cubicTo(0.000092f, 13.58954f, 0f, 13.010458f, 0f, 12.284375f)
        lineTo(0f, 4.798992f)
        cubicTo(0f, 4.073125f, 0.000117f, 3.494525f, 0.03825f, 3.027341f)
        cubicTo(0.077417f, 2.547991f, 0.15895f, 2.136742f, 0.35075f, 1.760258f)
        cubicTo(0.659733f, 1.153842f, 1.153042f, 0.660558f, 1.759442f, 0.351567f)
        cubicTo(2.135958f, 0.159717f, 2.547125f, 0.078233f, 3.026533f, 0.039067f)
        cubicTo(3.493875f, 0.000917f, 4.852725f, -0.000008f, 5.579408f, 0f)
        lineTo(6.823741f, 0f)
        close()
        moveTo(2.635091f, 13.698708f)
        lineTo(2.63265f, 13.699541f)
        lineTo(2.561041f, 13.702791f)
        lineTo(2.5586f, 13.702791f)
        cubicTo(2.180683f, 13.741374f, 1.885775f, 14.061041f, 1.885583f, 14.449041f)
        cubicTo(1.88575f, 14.837041f, 2.180641f, 15.156708f, 2.5586f, 15.195291f)
        lineTo(2.561041f, 15.196124f)
        lineTo(2.63265f, 15.199375f)
        lineTo(8.542491f, 15.199375f)
        cubicTo(8.956575f, 15.199375f, 9.292658f, 14.863124f, 9.292825f, 14.449041f)
        cubicTo(9.292575f, 14.035041f, 8.956575f, 13.698708f, 8.542491f, 13.698708f)
        lineTo(2.635091f, 13.698708f)
        close()
        moveTo(2.633467f, 10.965208f)
        lineTo(2.56185f, 10.968458f)
        lineTo(2.559408f, 10.969208f)
        cubicTo(2.181258f, 11.007625f, 1.885766f, 11.327291f, 1.885583f, 11.715458f)
        cubicTo(1.88575f, 12.103708f, 2.18125f, 12.423375f, 2.559408f, 12.461791f)
        lineTo(2.56185f, 12.461791f)
        lineTo(2.633467f, 12.465042f)
        lineTo(5.480991f, 12.465792f)
        cubicTo(5.894825f, 12.465625f, 6.231075f, 12.129458f, 6.231325f, 11.715458f)
        cubicTo(6.231075f, 11.301624f, 5.894825f, 10.965374f, 5.480991f, 10.965208f)
        lineTo(2.633467f, 10.965208f)
        close()
        moveTo(6.175908f, 1.106775f)
        lineTo(6.175908f, 4.3986f)
        cubicTo(6.175908f, 4.751267f, 6.175158f, 5.054875f, 6.195491f, 5.304367f)
        cubicTo(6.216991f, 5.567f, 6.265408f, 5.827425f, 6.392408f, 6.076658f)
        cubicTo(6.582491f, 6.449367f, 6.885574f, 6.752541f, 7.258324f, 6.942541f)
        cubicTo(7.507491f, 7.069458f, 7.767158f, 7.117208f, 8.029825f, 7.138708f)
        cubicTo(8.279408f, 7.159041f, 8.583491f, 7.159041f, 8.936324f, 7.159041f)
        lineTo(12.126492f, 7.159041f)
        lineTo(12.126492f, 6.578775f)
        cubicTo(12.126492f, 6.332983f, 12.126324f, 6.204458f, 12.098824f, 6.057133f)
        cubicTo(12.077991f, 5.94615f, 12.026407f, 5.782075f, 11.979157f, 5.679525f)
        cubicTo(11.91649f, 5.543567f, 11.861407f, 5.46625f, 11.75699f, 5.319009f)
        cubicTo(11.661574f, 5.184475f, 11.558741f, 5.052667f, 11.467325f, 4.965825f)
        lineTo(8.188491f, 1.816408f)
        cubicTo(7.922491f, 1.560967f, 7.784157f, 1.427492f, 7.623741f, 1.332192f)
        cubicTo(7.482407f, 1.248342f, 7.328742f, 1.186508f, 7.168825f, 1.149092f)
        cubicTo(6.986992f, 1.1066f, 6.794158f, 1.106775f, 6.424992f, 1.106775f)
        lineTo(6.175908f, 1.106775f)
        close()
    } }
    const val ChatBubblePartsIconsVideoViewBox = 20f
    const val ChatBubblePartsIconsVideoX = 1.458333f
    const val ChatBubblePartsIconsVideoY = 2.23877f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsVideoPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(12.138668f, 0f)
        cubicTo(13.012168f, 0f, 13.665168f, 0f, 14.182918f, 0.042317f)
        cubicTo(14.700001f, 0.0846f, 15.078583f, 0.16925f, 15.4045f, 0.335283f)
        cubicTo(15.982917f, 0.630158f, 16.454001f, 1.100358f, 16.748834f, 1.678875f)
        cubicTo(16.914918f, 2.004808f, 16.99875f, 2.383958f, 17.041f, 2.9012f)
        cubicTo(17.083334f, 3.418892f, 17.083334f, 4.071392f, 17.083334f, 4.944659f)
        lineTo(17.083334f, 10.576975f)
        cubicTo(17.083334f, 11.450558f, 17.083334f, 12.103475f, 17.041f, 12.621225f)
        cubicTo(16.99875f, 13.138308f, 16.914918f, 13.516892f, 16.748834f, 13.842808f)
        cubicTo(16.454001f, 14.421392f, 15.983083f, 14.892308f, 15.4045f, 15.187141f)
        cubicTo(14.975667f, 15.405641f, 14.457084f, 15.481474f, 13.654f, 15.507808f)
        lineTo(13.291833f, 15.516725f)
        lineTo(12.303084f, 15.520058f)
        lineTo(12.133001f, 15.521641f)
        lineTo(4.950359f, 15.521641f)
        lineTo(4.780275f, 15.520058f)
        cubicTo(3.961783f, 15.519808f, 3.344283f, 15.517642f, 2.851567f, 15.474475f)
        cubicTo(2.359392f, 15.431225f, 1.994267f, 15.347891f, 1.678875f, 15.187141f)
        cubicTo(1.100358f, 14.892308f, 0.63015f, 14.421308f, 0.335283f, 13.842808f)
        cubicTo(0.16925f, 13.516892f, 0.0846f, 13.138391f, 0.042317f, 12.621225f)
        cubicTo(0f, 12.103475f, 0f, 11.450558f, 0f, 10.576975f)
        lineTo(0f, 4.944659f)
        cubicTo(0f, 4.0714f, 0.000033f, 3.418883f, 0.042317f, 2.9012f)
        cubicTo(0.084592f, 2.383958f, 0.169217f, 2.004808f, 0.335283f, 1.678875f)
        cubicTo(0.630117f, 1.100525f, 1.100525f, 0.630117f, 1.678875f, 0.335283f)
        cubicTo(2.004808f, 0.169217f, 2.383958f, 0.084592f, 2.901209f, 0.042317f)
        cubicTo(3.418892f, 0.000033f, 4.0714f, 0f, 4.944658f, 0f)
        lineTo(12.138668f, 0f)
        close()
        moveTo(2.294925f, 12.320975f)
        cubicTo(1.92245f, 12.320975f, 1.675425f, 12.320975f, 1.485192f, 12.333975f)
        cubicTo(1.447458f, 12.336558f, 1.413575f, 12.338891f, 1.383467f, 12.342141f)
        lineTo(1.338708f, 12.346975f)
        lineTo(1.34115f, 12.392557f)
        cubicTo(1.342158f, 12.408141f, 1.3426f, 12.419392f, 1.343583f, 12.436558f)
        cubicTo(1.345092f, 12.462558f, 1.34725f, 12.488057f, 1.349283f, 12.513057f)
        cubicTo(1.384967f, 12.949391f, 1.447542f, 13.136391f, 1.503908f, 13.247058f)
        cubicTo(1.673083f, 13.578974f, 1.942692f, 13.849391f, 2.274575f, 14.018558f)
        lineTo(2.277017f, 14.019391f)
        lineTo(2.372234f, 14.060059f)
        lineTo(2.374675f, 14.060891f)
        cubicTo(2.494408f, 14.103891f, 2.681442f, 14.145559f, 3.008625f, 14.172392f)
        cubicTo(3.261159f, 14.192975f, 3.556909f, 14.201308f, 3.923342f, 14.205724f)
        lineTo(3.965658f, 14.206557f)
        lineTo(3.970542f, 14.164225f)
        cubicTo(3.976625f, 14.115392f, 3.981933f, 14.062807f, 3.981933f, 14.007141f)
        cubicTo(3.981933f, 13.634641f, 3.981892f, 13.387725f, 3.968917f, 13.197392f)
        lineTo(3.9445f, 12.988308f)
        lineTo(3.943683f, 12.984225f)
        lineTo(3.9152f, 12.884892f)
        lineTo(3.913575f, 12.880058f)
        lineTo(3.880208f, 12.808391f)
        cubicTo(3.795983f, 12.646558f, 3.664842f, 12.513641f, 3.504233f, 12.427557f)
        lineTo(3.501792f, 12.426724f)
        lineTo(3.425292f, 12.390141f)
        lineTo(3.42285f, 12.389309f)
        lineTo(3.3138f, 12.35839f)
        cubicTo(3.263775f, 12.348724f, 3.197134f, 12.340225f, 3.105467f, 12.333975f)
        cubicTo(2.915175f, 12.320975f, 2.667558f, 12.320975f, 2.294925f, 12.320975f)
        close()
        moveTo(14.788417f, 12.320975f)
        cubicTo(14.416f, 12.320975f, 14.168918f, 12.321058f, 13.978668f, 12.333975f)
        cubicTo(13.886501f, 12.340308f, 13.818833f, 12.34864f, 13.76875f, 12.35839f)
        lineTo(13.764666f, 12.359225f)
        lineTo(13.666168f, 12.387724f)
        lineTo(13.665333f, 12.386891f)
        lineTo(13.6605f, 12.389309f)
        cubicTo(13.466416f, 12.469809f, 13.307167f, 12.615058f, 13.208833f, 12.798642f)
        lineTo(13.207167f, 12.800307f)
        lineTo(13.170585f, 12.877641f)
        lineTo(13.16975f, 12.880058f)
        cubicTo(13.148917f, 12.930475f, 13.127001f, 13.013725f, 13.114418f, 13.197392f)
        cubicTo(13.101418f, 13.387725f, 13.101418f, 13.634641f, 13.101418f, 14.007141f)
        cubicTo(13.101418f, 14.062391f, 13.105834f, 14.114892f, 13.112f, 14.164225f)
        lineTo(13.116834f, 14.206557f)
        lineTo(13.159167f, 14.205724f)
        cubicTo(13.526001f, 14.201308f, 13.822001f, 14.192975f, 14.074668f, 14.172392f)
        cubicTo(14.510668f, 14.136725f, 14.698084f, 14.074891f, 14.808751f, 14.018558f)
        lineTo(14.810416f, 14.017725f)
        lineTo(14.929168f, 13.950974f)
        lineTo(14.930001f, 13.950224f)
        cubicTo(15.206334f, 13.780641f, 15.432168f, 13.537474f, 15.580251f, 13.247058f)
        lineTo(15.581084f, 13.244642f)
        lineTo(15.62175f, 13.150225f)
        lineTo(15.622585f, 13.146974f)
        cubicTo(15.665501f, 13.027224f, 15.70725f, 12.840224f, 15.734083f, 12.513057f)
        cubicTo(15.736f, 12.489641f, 15.737001f, 12.465391f, 15.738084f, 12.443058f)
        cubicTo(15.738917f, 12.426724f, 15.740251f, 12.409807f, 15.741335f, 12.392557f)
        lineTo(15.743833f, 12.346975f)
        lineTo(15.699084f, 12.342141f)
        cubicTo(15.669167f, 12.338808f, 15.635501f, 12.336558f, 15.598167f, 12.333975f)
        cubicTo(15.407917f, 12.320975f, 15.160917f, 12.320975f, 14.788417f, 12.320975f)
        close()
        moveTo(1.905108f, 8.416308f)
        cubicTo(1.609042f, 8.416308f, 1.47805f, 8.418559f, 1.402183f, 8.425309f)
        lineTo(1.40055f, 8.425309f)
        lineTo(1.352542f, 8.431808f)
        lineTo(1.311033f, 8.436724f)
        lineTo(1.311033f, 10.571308f)
        cubicTo(1.311033f, 10.650058f, 1.311642f, 10.727808f, 1.31185f, 10.801558f)
        lineTo(1.31185f, 10.988808f)
        lineTo(1.352542f, 10.994476f)
        lineTo(1.399742f, 11.000142f)
        lineTo(1.402183f, 11.000975f)
        cubicTo(1.478058f, 11.007642f, 1.609083f, 11.009142f, 1.905108f, 11.009142f)
        lineTo(2.68555f, 11.009142f)
        cubicTo(3.078675f, 11.009142f, 3.181108f, 11.006225f, 3.252767f, 10.992058f)
        lineTo(3.256833f, 10.991225f)
        lineTo(3.379717f, 10.957058f)
        lineTo(3.382975f, 10.956225f)
        cubicTo(3.678575f, 10.849809f, 3.902084f, 10.595142f, 3.964842f, 10.280725f)
        lineTo(3.965658f, 10.277475f)
        lineTo(3.972984f, 10.217309f)
        lineTo(3.972984f, 10.215642f)
        cubicTo(3.979684f, 10.139808f, 3.981933f, 10.008975f, 3.981933f, 9.712725f)
        cubicTo(3.981933f, 9.416475f, 3.979692f, 9.285641f, 3.972984f, 9.209808f)
        lineTo(3.972984f, 9.208142f)
        lineTo(3.965658f, 9.148725f)
        lineTo(3.964842f, 9.145474f)
        cubicTo(3.902175f, 8.830974f, 3.678683f, 8.576558f, 3.382975f, 8.470058f)
        lineTo(3.379717f, 8.468391f)
        lineTo(3.256833f, 8.434226f)
        lineTo(3.252767f, 8.433391f)
        cubicTo(3.181108f, 8.419225f, 3.078517f, 8.416308f, 2.68555f, 8.416308f)
        lineTo(1.905108f, 8.416308f)
        close()
        moveTo(14.39775f, 8.416308f)
        cubicTo(14.1015f, 8.416308f, 13.970667f, 8.418559f, 13.894833f, 8.425309f)
        lineTo(13.89325f, 8.425309f)
        lineTo(13.833833f, 8.432641f)
        lineTo(13.830584f, 8.433391f)
        cubicTo(13.516001f, 8.496058f, 13.260751f, 8.719559f, 13.154334f, 9.015309f)
        lineTo(13.153501f, 9.018558f)
        lineTo(13.119334f, 9.142226f)
        lineTo(13.118501f, 9.145474f)
        cubicTo(13.104251f, 9.217141f, 13.101418f, 9.319308f, 13.101418f, 9.712725f)
        cubicTo(13.101418f, 10.105641f, 13.104335f, 10.208308f, 13.118501f, 10.279975f)
        lineTo(13.119334f, 10.283976f)
        lineTo(13.153501f, 10.406892f)
        lineTo(13.154334f, 10.410975f)
        cubicTo(13.260834f, 10.706641f, 13.516084f, 10.929391f, 13.830584f, 10.992058f)
        lineTo(13.833833f, 10.992808f)
        lineTo(13.89325f, 11.000142f)
        lineTo(13.894833f, 11.000975f)
        cubicTo(13.970667f, 11.007642f, 14.1015f, 11.009142f, 14.39775f, 11.009142f)
        lineTo(15.179f, 11.009142f)
        cubicTo(15.546667f, 11.009142f, 15.659668f, 11.006226f, 15.730835f, 10.994476f)
        lineTo(15.770668f, 10.987975f)
        lineTo(15.770668f, 10.947224f)
        cubicTo(15.770751f, 10.892141f, 15.771001f, 10.835726f, 15.771501f, 10.777976f)
        cubicTo(15.772084f, 10.711642f, 15.772334f, 10.641975f, 15.772334f, 10.571308f)
        lineTo(15.772334f, 8.437475f)
        lineTo(15.733251f, 8.430975f)
        cubicTo(15.662084f, 8.418892f, 15.550084f, 8.416308f, 15.179f, 8.416308f)
        lineTo(14.39775f, 8.416308f)
        close()
        moveTo(5.576984f, 6.776559f)
        cubicTo(5.03345f, 6.776559f, 4.5931f, 7.217642f, 4.5931f, 7.761226f)
        cubicTo(4.593267f, 8.304642f, 5.03355f, 8.745058f, 5.576984f, 8.745141f)
        lineTo(11.511251f, 8.745141f)
        cubicTo(12.054584f, 8.744974f, 12.494918f, 8.304559f, 12.495084f, 7.761226f)
        cubicTo(12.495084f, 7.217726f, 12.054667f, 6.776642f, 11.511251f, 6.776559f)
        lineTo(5.576984f, 6.776559f)
        close()
        moveTo(1.905108f, 4.512533f)
        cubicTo(1.609017f, 4.512533f, 1.47805f, 4.514792f, 1.402183f, 4.521483f)
        lineTo(1.40055f, 4.521483f)
        lineTo(1.354167f, 4.526367f)
        lineTo(1.312667f, 4.53125f)
        lineTo(1.312667f, 4.573567f)
        cubicTo(1.312592f, 4.627442f, 1.312175f, 4.682958f, 1.31185f, 4.739583f)
        lineTo(1.311033f, 4.950358f)
        lineTo(1.311033f, 7.083308f)
        lineTo(1.351725f, 7.089059f)
        lineTo(1.399742f, 7.096392f)
        lineTo(1.402183f, 7.096392f)
        cubicTo(1.47805f, 7.103059f, 1.609017f, 7.105308f, 1.905108f, 7.105308f)
        lineTo(2.68555f, 7.105308f)
        cubicTo(3.078592f, 7.105308f, 3.181108f, 7.102392f, 3.252767f, 7.088226f)
        lineTo(3.256833f, 7.087391f)
        lineTo(3.379717f, 7.053224f)
        lineTo(3.382975f, 7.052391f)
        cubicTo(3.678708f, 6.945891f, 3.9022f, 6.690725f, 3.964842f, 6.376141f)
        lineTo(3.965658f, 6.372892f)
        lineTo(3.972984f, 6.313475f)
        lineTo(3.972984f, 6.311808f)
        cubicTo(3.979692f, 6.235975f, 3.981933f, 6.105308f, 3.981933f, 5.808916f)
        cubicTo(3.981933f, 5.512516f, 3.979692f, 5.381842f, 3.972984f, 5.305992f)
        lineTo(3.972984f, 5.304358f)
        lineTo(3.965658f, 5.24495f)
        lineTo(3.964842f, 5.2417f)
        lineTo(3.933917f, 5.126141f)
        cubicTo(3.845108f, 4.865366f, 3.641617f, 4.658567f, 3.382975f, 4.565425f)
        lineTo(3.379717f, 4.564616f)
        lineTo(3.256833f, 4.530433f)
        lineTo(3.252767f, 4.529625f)
        lineTo(3.189292f, 4.520667f)
        cubicTo(3.111833f, 4.513925f, 2.980409f, 4.512533f, 2.68555f, 4.512533f)
        lineTo(1.905108f, 4.512533f)
        close()
        moveTo(14.39775f, 4.512533f)
        cubicTo(14.1015f, 4.512533f, 13.970667f, 4.514775f, 13.894833f, 4.521483f)
        lineTo(13.89325f, 4.521483f)
        lineTo(13.833833f, 4.528808f)
        lineTo(13.830584f, 4.529625f)
        cubicTo(13.516001f, 4.592292f, 13.260751f, 4.815775f, 13.154334f, 5.111491f)
        lineTo(13.153501f, 5.114742f)
        lineTo(13.119334f, 5.238442f)
        lineTo(13.118501f, 5.2417f)
        cubicTo(13.104251f, 5.313366f, 13.101418f, 5.415616f, 13.101418f, 5.808916f)
        cubicTo(13.101418f, 6.202308f, 13.104251f, 6.304475f, 13.118501f, 6.376141f)
        cubicTo(13.190001f, 6.735475f, 13.471251f, 7.016642f, 13.830584f, 7.088226f)
        lineTo(13.833833f, 7.089059f)
        lineTo(13.89325f, 7.096392f)
        lineTo(13.894833f, 7.096392f)
        cubicTo(13.970667f, 7.103059f, 14.1015f, 7.105308f, 14.39775f, 7.105308f)
        lineTo(15.179f, 7.105308f)
        cubicTo(15.550584f, 7.105308f, 15.662084f, 7.101975f, 15.733251f, 7.089809f)
        lineTo(15.772334f, 7.083308f)
        lineTo(15.772334f, 4.950358f)
        cubicTo(15.772334f, 4.879575f, 15.772084f, 4.810134f, 15.771501f, 4.74365f)
        cubicTo(15.771001f, 4.6857f, 15.770751f, 4.628942f, 15.770668f, 4.573567f)
        lineTo(15.770668f, 4.533692f)
        lineTo(15.730835f, 4.527183f)
        cubicTo(15.659668f, 4.515408f, 15.54625f, 4.512533f, 15.179f, 4.512533f)
        lineTo(14.39775f, 4.512533f)
        close()
        moveTo(3.923342f, 1.3151f)
        cubicTo(3.556792f, 1.319491f, 3.261109f, 1.32865f, 3.008625f, 1.349283f)
        cubicTo(2.572375f, 1.384983f, 2.3852f, 1.447542f, 2.274575f, 1.503908f)
        cubicTo(1.942767f, 1.673083f, 1.673067f, 1.94275f, 1.503908f, 2.274575f)
        cubicTo(1.447542f, 2.385208f, 1.384975f, 2.57235f, 1.349283f, 3.008625f)
        cubicTo(1.347233f, 3.033742f, 1.345108f, 3.059925f, 1.343583f, 3.085933f)
        cubicTo(1.34265f, 3.101983f, 1.3421f, 3.113533f, 1.34115f, 3.12825f)
        lineTo(1.338708f, 3.173825f)
        lineTo(1.383467f, 3.178708f)
        cubicTo(1.412858f, 3.181891f, 1.446742f, 3.185033f, 1.485192f, 3.187658f)
        cubicTo(1.675425f, 3.200642f, 1.92245f, 3.2015f, 2.294925f, 3.2015f)
        cubicTo(2.667558f, 3.2015f, 2.915175f, 3.200642f, 3.105467f, 3.187658f)
        cubicTo(3.289134f, 3.175108f, 3.372475f, 3.15315f, 3.42285f, 3.132325f)
        lineTo(3.425292f, 3.131508f)
        lineTo(3.501792f, 3.094892f)
        lineTo(3.504233f, 3.094075f)
        cubicTo(3.687742f, 2.995717f, 3.8331f, 2.836433f, 3.913575f, 2.642417f)
        lineTo(3.9152f, 2.636717f)
        lineTo(3.943683f, 2.537433f)
        lineTo(3.9445f, 2.534175f)
        cubicTo(3.95425f, 2.48405f, 3.962617f, 2.416442f, 3.968917f, 2.324217f)
        cubicTo(3.981884f, 2.133942f, 3.981933f, 1.88705f, 3.981933f, 1.514483f)
        cubicTo(3.981933f, 1.4586f, 3.9767f, 1.405758f, 3.970542f, 1.356608f)
        lineTo(3.965658f, 1.3151f)
        lineTo(3.923342f, 1.3151f)
        close()
        moveTo(13.116834f, 1.3151f)
        lineTo(13.112f, 1.356608f)
        cubicTo(13.10575f, 1.406258f, 13.101418f, 1.459042f, 13.101418f, 1.514483f)
        cubicTo(13.101418f, 1.887033f, 13.101418f, 2.133942f, 13.114418f, 2.324217f)
        cubicTo(13.126918f, 2.507717f, 13.148917f, 2.591158f, 13.16975f, 2.6416f)
        cubicTo(13.261667f, 2.863508f, 13.438666f, 3.040308f, 13.6605f, 3.132325f)
        lineTo(13.666168f, 3.134767f)
        lineTo(13.764666f, 3.162433f)
        lineTo(13.76875f, 3.16325f)
        cubicTo(13.818833f, 3.173f, 13.886501f, 3.181367f, 13.978668f, 3.187658f)
        cubicTo(14.168918f, 3.200617f, 14.416f, 3.2015f, 14.788417f, 3.2015f)
        cubicTo(15.160917f, 3.2015f, 15.407917f, 3.200633f, 15.598167f, 3.187658f)
        cubicTo(15.635917f, 3.185083f, 15.669334f, 3.181866f, 15.698251f, 3.178708f)
        lineTo(15.743833f, 3.173825f)
        lineTo(15.740584f, 3.12825f)
        cubicTo(15.739501f, 3.111192f, 15.738834f, 3.094675f, 15.738084f, 3.076167f)
        cubicTo(15.737251f, 3.053742f, 15.735833f, 3.030825f, 15.734083f, 3.008625f)
        cubicTo(15.70725f, 2.6814f, 15.665585f, 2.494425f, 15.622585f, 2.374675f)
        lineTo(15.62175f, 2.372233f)
        lineTo(15.581084f, 2.277017f)
        lineTo(15.580251f, 2.274575f)
        lineTo(15.520834f, 2.167967f)
        cubicTo(15.374751f, 1.924583f, 15.171834f, 1.7198f, 14.930001f, 1.57145f)
        lineTo(14.929168f, 1.570633f)
        lineTo(14.810416f, 1.504716f)
        lineTo(14.808751f, 1.503908f)
        lineTo(14.708667f, 1.460775f)
        cubicTo(14.588834f, 1.4178f, 14.401751f, 1.376033f, 14.074668f, 1.349283f)
        cubicTo(13.822001f, 1.328642f, 13.526167f, 1.319491f, 13.159167f, 1.3151f)
        lineTo(13.116834f, 1.3151f)
        close()
    } }
    const val ChatBubblePartsIconsFileViewBox = 20f
    const val ChatBubblePartsIconsFileX = 1.459147f
    const val ChatBubblePartsIconsFileY = 2.678223f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsFilePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(5.57536f, 0.000009f)
        cubicTo(5.948035f, -0.000066f, 6.204034f, -0.000442f, 6.452634f, 0.038258f)
        cubicTo(6.970268f, 0.118858f, 7.460935f, 0.322967f, 7.882518f, 0.633959f)
        cubicTo(8.084935f, 0.783325f, 8.264935f, 0.964984f, 8.527018f, 1.229667f)
        cubicTo(8.532602f, 1.235317f, 8.538268f, 1.241542f, 8.544101f, 1.247567f)
        cubicTo(8.549851f, 1.253467f, 8.556018f, 1.259392f, 8.562018f, 1.265475f)
        cubicTo(8.871018f, 1.577475f, 8.980435f, 1.685475f, 9.095018f, 1.770025f)
        cubicTo(9.352685f, 1.960008f, 9.652768f, 2.08535f, 9.969101f, 2.134608f)
        cubicTo(10.109684f, 2.156458f, 10.263018f, 2.1574f, 10.701518f, 2.1574f)
        lineTo(11.368852f, 2.1574f)
        cubicTo(12.511852f, 2.157383f, 13.431601f, 2.15815f, 14.156935f, 2.2518f)
        cubicTo(14.908601f, 2.348884f, 15.541601f, 2.555642f, 16.054685f, 3.036308f)
        cubicTo(16.105851f, 3.084275f, 16.156435f, 3.134859f, 16.204435f, 3.186042f)
        cubicTo(16.685102f, 3.69915f, 16.891851f, 4.33215f, 16.988934f, 5.083833f)
        cubicTo(17.082601f, 5.809125f, 17.083351f, 6.728876f, 17.083351f, 7.871876f)
        lineTo(17.083351f, 8.824875f)
        cubicTo(17.083351f, 10.018292f, 17.083019f, 10.978125f, 16.981602f, 11.732625f)
        cubicTo(16.876352f, 12.515625f, 16.651352f, 13.171874f, 16.131185f, 13.692207f)
        cubicTo(15.610852f, 14.212457f, 14.954518f, 14.438125f, 14.171518f, 14.543459f)
        cubicTo(13.417185f, 14.644875f, 12.457102f, 14.644375f, 11.263852f, 14.644375f)
        lineTo(5.819501f, 14.644375f)
        cubicTo(4.62586f, 14.644375f, 3.665501f, 14.644875f, 2.910968f, 14.543459f)
        cubicTo(2.127776f, 14.438125f, 1.471743f, 14.212624f, 0.951335f, 13.692207f)
        cubicTo(0.430985f, 13.171791f, 0.206201f, 12.515792f, 0.100909f, 11.732625f)
        cubicTo(-0.000491f, 10.978125f, -0.000024f, 10.018292f, 0.000001f, 8.824875f)
        lineTo(0.000001f, 5.122083f)
        cubicTo(-0.000007f, 4.258808f, -0.000599f, 3.563992f, 0.054526f, 3.006192f)
        cubicTo(0.111409f, 2.430717f, 0.231734f, 1.932784f, 0.516759f, 1.490084f)
        cubicTo(0.767993f, 1.0999f, 1.099893f, 0.767992f, 1.490068f, 0.516775f)
        cubicTo(1.932768f, 0.231742f, 2.430701f, 0.111417f, 3.006185f, 0.054534f)
        cubicTo(3.563976f, -0.000583f, 4.258818f, 0f, 5.122068f, 0.000009f)
        lineTo(5.57536f, 0.000009f)
        close()
    } }
    const val ChatBubblePartsIconsImageViewBox = 20f
    const val ChatBubblePartsIconsImageX = 1.460775f
    const val ChatBubblePartsIconsImageY = 2.242839f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubblePartsIconsImagePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(12.135547f, 0f)
        lineTo(13.29363f, 0.005692f)
        lineTo(13.655713f, 0.013833f)
        cubicTo(14.458297f, 0.040175f, 14.976131f, 0.117033f, 15.404631f, 0.335283f)
        cubicTo(15.982881f, 0.629992f, 16.453464f, 1.100558f, 16.748214f, 1.678875f)
        cubicTo(16.914214f, 2.004883f, 16.998963f, 2.383517f, 17.04113f, 2.9012f)
        cubicTo(17.08338f, 3.419517f, 17.083464f, 4.073042f, 17.083464f, 4.947917f)
        lineTo(17.083464f, 10.5664f)
        lineTo(17.077797f, 11.724483f)
        lineTo(17.072047f, 11.929483f)
        lineTo(17.072881f, 11.935234f)
        cubicTo(17.078964f, 11.993651f, 17.077381f, 12.052067f, 17.068048f, 12.1094f)
        lineTo(17.068048f, 12.1159f)
        cubicTo(17.040798f, 12.901316f, 16.963714f, 13.4114f, 16.748964f, 13.833817f)
        lineTo(16.629381f, 14.047066f)
        cubicTo(16.334298f, 14.528066f, 15.911631f, 14.920317f, 15.406214f, 15.178234f)
        lineTo(15.278463f, 15.237651f)
        cubicTo(14.926963f, 15.388401f, 14.50913f, 15.45715f, 13.929963f, 15.488316f)
        lineTo(13.29363f, 15.50865f)
        lineTo(12.135547f, 15.514317f)
        lineTo(4.956197f, 15.514317f)
        lineTo(3.798155f, 15.50865f)
        cubicTo(2.868205f, 15.493983f, 2.282097f, 15.438901f, 1.813297f, 15.237651f)
        lineTo(1.685531f, 15.178234f)
        cubicTo(1.243356f, 14.952567f, 0.864272f, 14.6244f, 0.578755f, 14.22365f)
        lineTo(0.462381f, 14.047066f)
        lineTo(0.342755f, 13.833817f)
        cubicTo(0.12513f, 13.40565f, 0.048422f, 12.88815f, 0.022114f, 12.086566f)
        lineTo(0.01398f, 11.724483f)
        lineTo(0.013164f, 11.530733f)
        lineTo(0.011539f, 11.522651f)
        cubicTo(-0.00417f, 11.441567f, -0.00352f, 11.357817f, 0.011539f, 11.276817f)
        lineTo(0.011539f, 11.2679f)
        lineTo(0.00828f, 10.5664f)
        lineTo(0.00828f, 4.947917f)
        cubicTo(0.00828f, 4.127683f, 0.008347f, 3.501883f, 0.043272f, 2.999675f)
        cubicTo(0.078156f, 2.498192f, 0.147231f, 2.123258f, 0.284164f, 1.8042f)
        lineTo(0.284972f, 1.805008f)
        lineTo(0.343564f, 1.678875f)
        cubicTo(0.601422f, 1.172875f, 0.993331f, 0.748617f, 1.474756f, 0.453283f)
        lineTo(1.687156f, 0.335283f)
        cubicTo(2.176831f, 0.085858f, 2.783355f, 0.021667f, 3.798155f, 0.005692f)
        lineTo(4.956197f, 0f)
        lineTo(12.135547f, 0f)
        close()
        moveTo(6.122372f, 6.247567f)
        cubicTo(5.684764f, 6.23465f, 5.256506f, 6.36815f, 4.905739f, 6.624316f)
        lineTo(4.904114f, 6.625984f)
        lineTo(4.762514f, 6.740734f)
        lineTo(4.760889f, 6.742317f)
        lineTo(1.333964f, 9.7884f)
        cubicTo(1.323805f, 9.797484f, 1.318506f, 9.81065f, 1.318506f, 9.824233f)
        lineTo(1.318506f, 10.5664f)
        cubicTo(1.318506f, 11.013233f, 1.318505f, 11.384734f, 1.323389f, 11.700068f)
        cubicTo(1.328305f, 12.017568f, 1.33818f, 12.279983f, 1.356747f, 12.507316f)
        cubicTo(1.39243f, 12.9434f, 1.454197f, 13.130734f, 1.510555f, 13.241401f)
        cubicTo(1.67968f, 13.573067f, 1.949514f, 13.8429f, 2.281231f, 14.012067f)
        lineTo(2.284489f, 14.012817f)
        lineTo(2.378889f, 14.053567f)
        lineTo(2.381331f, 14.0544f)
        cubicTo(2.501047f, 14.097317f, 2.688272f, 14.139066f, 3.015281f, 14.165816f)
        cubicTo(3.467747f, 14.202816f, 4.059681f, 14.204067f, 4.956197f, 14.204067f)
        lineTo(6.679014f, 14.204067f)
        cubicTo(6.69788f, 14.2039f, 6.714697f, 14.192984f, 6.722147f, 14.17565f)
        cubicTo(6.753989f, 14.099817f, 6.801098f, 14.028401f, 6.862939f, 13.966484f)
        lineTo(10.69838f, 10.130234f)
        cubicTo(10.707297f, 10.121234f, 10.712214f, 10.10865f, 10.712214f, 10.096067f)
        cubicTo(10.712214f, 10.083483f, 10.707214f, 10.071567f, 10.69838f, 10.06265f)
        lineTo(7.455381f, 6.82615f)
        cubicTo(7.454214f, 6.82465f, 7.453547f, 6.82265f, 7.45213f, 6.821317f)
        cubicTo(7.098214f, 6.467484f, 6.622455f, 6.2624f, 6.122372f, 6.247567f)
        close()
        moveTo(12.83463f, 10.0529f)
        cubicTo(12.756463f, 10.056567f, 12.679965f, 10.076317f, 12.610798f, 10.11065f)
        lineTo(12.54488f, 10.149733f)
        lineTo(12.540797f, 10.152984f)
        lineTo(12.467631f, 10.213234f)
        lineTo(8.558048f, 14.123567f)
        cubicTo(8.544631f, 14.137067f, 8.540297f, 14.157151f, 8.547547f, 14.174817f)
        cubicTo(8.55488f, 14.192567f, 8.572297f, 14.204067f, 8.591464f, 14.204067f)
        lineTo(12.135547f, 14.204067f)
        cubicTo(13.031797f, 14.204067f, 13.623214f, 14.202816f, 14.075631f, 14.165816f)
        cubicTo(14.511964f, 14.13015f, 14.699881f, 14.0684f, 14.810548f, 14.012067f)
        lineTo(14.812131f, 14.011234f)
        lineTo(14.930131f, 13.944483f)
        lineTo(14.931798f, 13.94365f)
        cubicTo(15.207881f, 13.774233f, 15.433214f, 13.531651f, 15.581214f, 13.241401f)
        lineTo(15.582047f, 13.23815f)
        lineTo(15.622714f, 13.143733f)
        lineTo(15.623547f, 13.141233f)
        cubicTo(15.666464f, 13.021566f, 15.708214f, 12.8344f, 15.735048f, 12.507316f)
        cubicTo(15.739964f, 12.446816f, 15.744298f, 12.383484f, 15.748048f, 12.317734f)
        cubicTo(15.748881f, 12.30265f, 15.743298f, 12.287483f, 15.731715f, 12.277816f)
        lineTo(13.217131f, 10.181483f)
        lineTo(13.213881f, 10.179067f)
        lineTo(13.135715f, 10.125317f)
        lineTo(13.136547f, 10.124483f)
        lineTo(13.131631f, 10.122067f)
        cubicTo(13.041465f, 10.071984f, 12.938463f, 10.04815f, 12.83463f, 10.0529f)
        close()
        moveTo(11.613131f, 2.761225f)
        cubicTo(10.552714f, 2.761658f, 9.692797f, 3.621392f, 9.692547f, 4.6818f)
        cubicTo(9.692547f, 5.742417f, 10.553464f, 6.602734f, 11.613881f, 6.60315f)
        cubicTo(12.674547f, 6.602984f, 13.534463f, 5.742525f, 13.534463f, 4.6818f)
        cubicTo(13.534213f, 3.621284f, 12.673631f, 2.761458f, 11.613131f, 2.761225f)
        close()
    } }
    const val ChatBubblePartsPlaceholderRadius = 2f
    const val ChatBubblePartsPlaceholderDefaultAspectRatio = 1f
    const val ChatBubbleRadius = 16f
    const val ChatBubblePaddingX = 16f
    const val ChatBubblePaddingY = 12f
    const val ChatBubbleCompactPadding = 12f
    const val ChatBubbleGap = 4f
    const val ChatBubbleAdditionalPadding = 8f
    const val ChatBubbleMaxWidth = 560f
    const val ChatBubbleAttachmentSize = 44f
    const val ChatBubbleAttachmentGap = 8f
    const val ChatBubblePreviewPadding = 12f
    const val ChatBubblePreviewRadius = 8f
    const val ChatBubblePreviewGap = 12f
    const val ChatBubbleBodyFontSize = 16f
    const val ChatBubbleBodyLineHeight = 24f
    const val ChatBubbleBodyFontWeight = 400f
    const val ChatBubbleBodyLetterSpacing = -0.25f
    const val ChatBubbleTitleFontSize = 16f
    const val ChatBubbleTitleLineHeight = 24f
    const val ChatBubbleTitleFontWeight = 500f
    const val ChatBubbleTitleLetterSpacing = 0f
    const val ChatBubbleCaptionFontSize = 12f
    const val ChatBubbleCaptionLineHeight = 12f
    const val ChatBubbleCaptionFontWeight = 500f
    const val ChatBubbleCaptionLetterSpacing = 0f
    const val ChatBubbleRolesIncoming = "bg-primary"
    const val ChatBubbleRolesOutgoing = "bg-secondary"
    const val ChatBubbleRolesLabel = "label-primary"
    const val ChatBubbleRolesCaption = "label-secondary"
    const val ChatBubbleRolesAuthor = "label-brand-readable"
    const val ChatBubbleRolesPreview = "fill-quaternary"
    const val ChatBubbleRolesBorder = "border-base"
    const val ChatBubbleTailWidth = 19f
    const val ChatBubbleTailHeight = 32f
    const val ChatBubbleTailOverhang = 7f
    const val ChatBubbleTailFillViewBox = 32f
    const val ChatBubbleTailFillX = 1.6235300302505493f
    const val ChatBubbleTailFillY = 0f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubbleTailFillPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(9.376469612121582f, 23f)
        cubicTo(9.376469612121582f, 26.483677625656128f, 11.356038570404053f, 29.501970291137695f, 14.250493049621582f, 30.998046875f)
        cubicTo(7.740340709686279f, 30.94448795169592f, 2.2187941521406174f, 26.744587421417236f, 0.19837264716625214f, 20.90943145751953f)
        cubicTo(-0.7051417380571365f, 18.300001859664917f, 1.615046501159668f, 16f, 4.37647008895874f, 16f)
        cubicTo(7.1378936767578125f, 16f, 9.376469612121582f, 13.761423587799072f, 9.376469612121582f, 11f)
        lineTo(9.376469612121582f, 1f)
        lineTo(9.376469612121582f, 23f)
        close()
    } }
    const val ChatBubbleTailBorderViewBox = 32f
    const val ChatBubbleTailBorderX = 1.6235300302505493f
    const val ChatBubbleTailBorderY = 0f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubbleTailBorderPath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(10.376469612121582f, 0f)
        lineTo(10.376469612121582f, 23f)
        cubicTo(10.376469612121582f, 26.861172199249268f, 13.111828804016113f, 30.083746135234833f, 16.7504940032959f, 30.8349609375f)
        cubicTo(16.968972206115723f, 30.88850212097168f, 17.1694393157959f, 31.093141555786133f, 17.1694393157959f, 31.328125f)
        cubicTo(17.1694393157959f, 31.555060535669327f, 17.0181847512722f, 31.75226916372776f, 16.8110408782959f, 31.8154296875f)
        cubicTo(16.376909255981445f, 31.999614715576172f, 15.204056024551392f, 32f, 14.376469612121582f, 32f)
        cubicTo(10.2255277633667f, 32f, 6.444536447525024f, 30.418468713760376f, 3.6010794639587402f, 27.826171875f)
        cubicTo(3.8670264780521393f, 27.618725150823593f, 4.124487936496735f, 27.401317447423935f, 4.37549352645874f, 27.1767578125f)
        cubicTo(7.000487804412842f, 29.526711225509644f, 10.45714521408081f, 30.96683906018734f, 14.250493049621582f, 30.998046875f)
        cubicTo(11.356038570404053f, 29.501970291137695f, 9.376469612121582f, 26.483677625656128f, 9.376469612121582f, 23f)
        lineTo(9.376469612121582f, 0f)
        lineTo(10.376469612121582f, 0f)
        close()
    } }
    const val ChatBubbleDeliverySingleViewBox = 16f
    const val ChatBubbleDeliverySingleX = 4.133463f
    const val ChatBubbleDeliverySingleY = 4.233073f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubbleDeliverySinglePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(6.486669f, 0.28929f)
        cubicTo(6.658202f, 0.00579f, 7.027403f, -0.084737f, 7.310869f, 0.086817f)
        cubicTo(7.594069f, 0.25845f, 7.684736f, 0.627017f, 7.513336f, 0.910383f)
        lineTo(4.116203f, 6.524296f)
        cubicTo(4.031603f, 6.664162f, 3.947736f, 6.803829f, 3.867536f, 6.912963f)
        cubicTo(3.785469f, 7.024629f, 3.663202f, 7.16763f, 3.474936f, 7.26063f)
        cubicTo(3.230736f, 7.381297f, 2.949536f, 7.40383f, 2.689136f, 7.32383f)
        cubicTo(2.488629f, 7.262163f, 2.345269f, 7.140896f, 2.246429f, 7.04383f)
        cubicTo(2.149749f, 6.948896f, 2.044456f, 6.82403f, 1.938482f, 6.69943f)
        lineTo(0.142909f, 4.588763f)
        cubicTo(-0.071758f, 4.336363f, -0.041058f, 3.957764f, 0.211269f, 3.743097f)
        cubicTo(0.463622f, 3.52843f, 0.842249f, 3.558563f, 1.056976f, 3.810763f)
        lineTo(2.852536f, 5.922096f)
        cubicTo(2.906203f, 5.985163f, 2.949003f, 6.034896f, 2.984069f, 6.075096f)
        cubicTo(3.012269f, 6.029763f, 3.046603f, 5.973496f, 3.089536f, 5.902563f)
        lineTo(6.486669f, 0.28929f)
        close()
    } }
    const val ChatBubbleDeliveryDoubleViewBox = 16f
    const val ChatBubbleDeliveryDoubleX = 2.73112f
    const val ChatBubbleDeliveryDoubleY = 4.233073f
    // Shared contour: transform the canvas, never mutate this path.
    val ChatBubbleDeliveryDoublePath by lazy { androidx.compose.ui.graphics.Path().apply {
        moveTo(6.486681f, 0.289208f)
        cubicTo(6.658281f, 0.005948f, 7.027481f, -0.084759f, 7.310881f, 0.086735f)
        cubicTo(7.593881f, 0.258341f, 7.684481f, 0.627015f, 7.513348f, 0.910301f)
        lineTo(4.116214f, 6.524261f)
        cubicTo(4.03168f, 6.663994f, 3.94768f, 6.803794f, 3.86752f, 6.912928f)
        cubicTo(3.785514f, 7.024461f, 3.663014f, 7.167527f, 3.47494f, 7.260594f)
        cubicTo(3.23078f, 7.381194f, 2.949454f, 7.403661f, 2.689134f, 7.323727f)
        cubicTo(2.48866f, 7.262061f, 2.345267f, 7.140795f, 2.246427f, 7.043795f)
        cubicTo(2.149754f, 6.948861f, 2.044454f, 6.823928f, 1.938487f, 6.699395f)
        lineTo(0.142914f, 4.588661f)
        cubicTo(-0.071759f, 4.336328f, -0.041059f, 3.957728f, 0.211274f, 3.742994f)
        cubicTo(0.463621f, 3.528594f, 0.842334f, 3.558528f, 1.056974f, 3.810661f)
        lineTo(2.852547f, 5.921995f)
        cubicTo(2.906174f, 5.985061f, 2.948981f, 6.034794f, 2.984061f, 6.074994f)
        cubicTo(3.012254f, 6.029728f, 3.046701f, 5.973261f, 3.089527f, 5.902461f)
        lineTo(6.486681f, 0.289208f)
        close()
        moveTo(9.291202f, 0.28917f)
        cubicTo(9.462735f, 0.00583f, 9.831335f, -0.08467f, 10.114801f, 0.086697f)
        cubicTo(10.398201f, 0.258203f, 10.489268f, 0.62679f, 10.317868f, 0.910264f)
        lineTo(6.600468f, 7.052823f)
        cubicTo(6.428868f, 7.336223f, 6.060335f, 7.426823f, 5.776868f, 7.25529f)
        cubicTo(5.493535f, 7.08369f, 5.402868f, 6.715224f, 5.574401f, 6.431757f)
        lineTo(9.291202f, 0.28917f)
        close()
    } }
    val ChatBubbleDefaultColor = LabChatBubbleColor.Blue
    const val ChatBubbleAdditionalGap = 4f
    const val ChatBubbleAdditionalPaddingBottom = 8f
    const val ChatBubbleAdditionalRadius = 8f
    const val ChatBubbleAdditionalBorderWidth = 2f
    const val ChatBubbleAdditionalTextGap = -4f
    const val ChatBubbleAdditionalThumbnailSize = 44f
    const val ChatBubbleAdditionalThumbnailRadius = 2f
    const val ChatBubbleAdditionalTintOpacity = 0.12f
    const val ChatBubbleAdditionalReplyGap = 8f
    const val ChatBubbleStatusGap = 0f
    const val ChatBubbleStatusTimeMinWidth = 48f
    const val ChatBubbleStatusMinHeight = 16f
    const val ChatBubbleStatusOverlayPadding = 8f
    const val ChatBubbleStatusOverlayRadius = 12f
    const val ChatBubbleStatusOverlayInset = 4f
    const val ChatBubbleStatusOverlayPaintBaseRole = "bg-static-dark"
    const val ChatBubbleStatusOverlayPaintLabelRole = "label-static-light-primary"
    const val ChatBubbleStatusOverlayPaintSentLabelOpacity = 0.72f
    const val ChatBubbleStatusOverlayPaintOpacityNormal = 0.6f
    const val ChatBubbleStatusOverlayPaintOpacityMore = 0.7f
    const val ChatBubbleStatusPlainPaintSentRole = "label-secondary"
    const val ChatBubbleStatusPlainPaintReceivedRole = "label-info-primary"
    const val ChatBubbleStatusRolesTime = "label-secondary"
    const val ChatBubbleStatusRolesSent = "chat-status-sent"
    const val ChatBubbleStatusRolesReceived = "chat-status-received"
    const val ChatBubbleStatusRolesOverlay = "chat-status-overlay-label"
    const val ChatBubbleStatusRolesOverlaySent = "chat-status-overlay-sent"
    const val ChatBubbleStatusRolesOverlayFill = "chat-status-overlay-fill"
    val AlertDialogS = LabAlertDialogMetrics(384f, 24f, 24f)
    val AlertDialogM = LabAlertDialogMetrics(480f, 36f, 36f)
    val AlertDialogL = LabAlertDialogMetrics(640f, 40f, 36f)
    const val AlertDialogRadius = 24f
    const val AlertDialogCornerSmoothing = 0.6f
    const val AlertDialogStrokeWidth = 1f
    val AlertDialogMaterial get() = LabMaterials.elevated
    val AlertDialogShadow = emptyList<LabShadowLayer>()
    const val AlertDialogLabelsGap = 12f
    const val AlertDialogActionsGap = 8f
    const val AlertDialogTitleFontSize = 20f
    const val AlertDialogTitleLineHeight = 20f
    const val AlertDialogTitleFontWeight = 600f
    const val AlertDialogTitleLetterSpacing = -0.33f
    const val AlertDialogDescriptionFontSize = 16f
    const val AlertDialogDescriptionLineHeight = 24f
    const val AlertDialogDescriptionFontWeight = 400f
    const val AlertDialogDescriptionLetterSpacing = -0.25f
    const val AlertDialogRolesLabel = "label-primary"
    const val AlertDialogRolesDescription = "label-secondary"
    const val AlertDialogRolesBorder = "border-base"
}
