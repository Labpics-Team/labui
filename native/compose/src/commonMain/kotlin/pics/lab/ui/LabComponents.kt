// Generated from packages/tokens/src/components.json. Do not edit.
package pics.lab.ui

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

public enum class LabChartsColor(internal val role: String) { Blue("chart-series-blue"), Orange("chart-series-orange"), Indigo("chart-series-indigo"), Purple("chart-series-purple"), Pink("chart-series-pink"), Green("chart-series-green"), Teal("chart-series-teal"), Mint("chart-series-mint"), Red("chart-series-red") }

public enum class LabBadgeColor(internal val role: String) { Neutral("neutral"), Gray("gray"), Blue("blue"), Red("red"), Orange("orange"), Green("green"), Yellow("yellow"), Teal("teal"), Mint("mint"), Indigo("indigo"), Purple("purple"), Pink("pink"), StaticDark("static-dark"), StaticLight("static-light"), Brand("brand") }

public enum class LabAvatarColor(internal val role: String) { Red("avatar-fill-red"), Orange("avatar-fill-orange"), Yellow("avatar-fill-yellow"), Green("avatar-fill-green"), Teal("avatar-fill-teal"), Mint("avatar-fill-mint"), Blue("avatar-fill-blue"), Indigo("avatar-fill-indigo"), Purple("avatar-fill-purple"), Pink("avatar-fill-pink") }

public enum class LabAvatarStatus(internal val role: String?, internal val label: String) { None(null, ""), Online("label-info-primary", "В сети"), Offline("label-quaternary", "Не в сети"), Away("label-warning-primary", "Нет на месте"), Dnd("label-danger-primary", "Не беспокоить") }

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
}
