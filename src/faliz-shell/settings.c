#include <adwaita.h>

#define APP_ID "com.faliz.OS.Settings"

static void add_credit_row(AdwPreferencesGroup *group, const char *title,
                           const char *uri, const char *subtitle) {
    AdwActionRow *row = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(row), title);
    adw_action_row_set_subtitle(row, subtitle);
    GtkWidget *link = gtk_link_button_new_with_label(uri, "Open");
    gtk_widget_set_valign(link, GTK_ALIGN_CENTER);
    adw_action_row_add_suffix(row, link);
    adw_preferences_group_add(group, GTK_WIDGET(row));
}

static void activate(GApplication *application, gpointer user_data) {
    (void)user_data;
    AdwPreferencesWindow *window = ADW_PREFERENCES_WINDOW(adw_preferences_window_new());
    gtk_window_set_application(GTK_WINDOW(window), GTK_APPLICATION(application));
    gtk_window_set_title(GTK_WINDOW(window), "FALIZ Settings");
    gtk_window_set_default_size(GTK_WINDOW(window), 760, 620);

    AdwPreferencesPage *appearance = ADW_PREFERENCES_PAGE(adw_preferences_page_new());
    adw_preferences_page_set_title(appearance, "Appearance");
    adw_preferences_page_set_icon_name(appearance, "applications-graphics-symbolic");
    adw_preferences_window_add(window, appearance);

    AdwPreferencesGroup *theme_group = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(theme_group, "Theme and desktop");
    adw_preferences_group_set_description(theme_group, "Personalize the FALIZ desktop surface.");
    adw_preferences_page_add(appearance, theme_group);

    AdwActionRow *dark_mode = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(dark_mode), "Dark theme");
    adw_action_row_set_subtitle(dark_mode, "Use graphite surfaces with purple and blue accents");
    GtkWidget *dark_switch = gtk_switch_new();
    gtk_switch_set_active(GTK_SWITCH(dark_switch), TRUE);
    gtk_widget_set_valign(dark_switch, GTK_ALIGN_CENTER);
    adw_action_row_add_suffix(dark_mode, dark_switch);
    adw_preferences_group_add(theme_group, GTK_WIDGET(dark_mode));

    AdwActionRow *animations = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(animations), "Desktop animations");
    adw_action_row_set_subtitle(animations, "Animate launcher, dock, and workspace transitions");
    GtkWidget *animation_switch = gtk_switch_new();
    gtk_switch_set_active(GTK_SWITCH(animation_switch), TRUE);
    gtk_widget_set_valign(animation_switch, GTK_ALIGN_CENTER);
    adw_action_row_add_suffix(animations, animation_switch);
    adw_preferences_group_add(theme_group, GTK_WIDGET(animations));

    AdwActionRow *wallpaper = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(wallpaper), "Wallpaper");
    adw_action_row_set_subtitle(wallpaper, "FALIZ Aurora — dark graphite gradient");
    adw_preferences_group_add(theme_group, GTK_WIDGET(wallpaper));

    AdwPreferencesPage *system = ADW_PREFERENCES_PAGE(adw_preferences_page_new());
    adw_preferences_page_set_title(system, "System");
    adw_preferences_page_set_icon_name(system, "preferences-system-symbolic");
    adw_preferences_window_add(window, system);

    AdwPreferencesGroup *session_group = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(session_group, "FALIZ session");
    adw_preferences_group_set_description(session_group, "KDE Plasma owns the panel, launcher, workspaces, notifications, and system tray.");
    adw_preferences_page_add(system, session_group);

    AdwActionRow *compositor = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(compositor), "Wayland compositor");
    adw_action_row_set_subtitle(compositor, "KDE Plasma — active Ubuntu 24.04 Wayland session");
    adw_action_row_add_suffix(compositor, gtk_image_new_from_icon_name("emblem-ok-symbolic"));
    adw_preferences_group_add(session_group, GTK_WIDGET(compositor));

    AdwActionRow *workspaces = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(workspaces), "Virtual workspaces");
    adw_action_row_set_subtitle(workspaces, "KDE Plasma manages virtual desktops and workspace switching");
    adw_preferences_group_add(session_group, GTK_WIDGET(workspaces));

    AdwPreferencesGroup *hardware = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(hardware, "Hardware services");
    adw_preferences_page_add(system, hardware);
    const char *services[][2] = {
        {"Network", "NetworkManager and Plasma Network Management"},
        {"Bluetooth", "BlueZ and KDE Bluetooth controls"},
        {"Audio", "PipeWire / WirePlumber"},
        {"Authorization", "Polkit"},
        {"Applications", "Flatpak ready"},
    };
    for (guint i = 0; i < G_N_ELEMENTS(services); i++) {
        AdwActionRow *row = ADW_ACTION_ROW(adw_action_row_new());
        adw_preferences_row_set_title(ADW_PREFERENCES_ROW(row), services[i][0]);
        adw_action_row_set_subtitle(row, services[i][1]);
        adw_action_row_add_suffix(row, gtk_image_new_from_icon_name("emblem-ok-symbolic"));
        adw_preferences_group_add(hardware, GTK_WIDGET(row));
    }

    AdwPreferencesGroup *operations = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(operations, "Operations and safety");
    adw_preferences_group_set_description(operations, "Professional system controls with explicit confirmation safeguards.");
    adw_preferences_page_add(system, operations);
    const char *operations_list[][2] = {
        {"Lock screen", "KDE Plasma screen locker"},
        {"Update manager", "Read-only update checks; apply requires confirmation"},
        {"Installer", "Disk listing and dry-run foundation; no destructive actions"},
        {"Power controls", "Systemd shutdown, restart, logout, and suspend integration"},
    };
    for (guint i = 0; i < G_N_ELEMENTS(operations_list); i++) {
        AdwActionRow *row = ADW_ACTION_ROW(adw_action_row_new());
        adw_preferences_row_set_title(ADW_PREFERENCES_ROW(row), operations_list[i][0]);
        adw_action_row_set_subtitle(row, operations_list[i][1]);
        adw_preferences_group_add(operations, GTK_WIDGET(row));
    }

    AdwPreferencesPage *applications = ADW_PREFERENCES_PAGE(adw_preferences_page_new());
    adw_preferences_page_set_title(applications, "Applications");
    adw_preferences_page_set_icon_name(applications, "applications-utilities-symbolic");
    adw_preferences_window_add(window, applications);
    AdwPreferencesGroup *native_apps = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(native_apps, "FALIZ native applications");
    adw_preferences_group_set_description(native_apps, "First-party tools share the FALIZ visual language and report real local system state.");
    adw_preferences_page_add(applications, native_apps);
    const char *native_app_list[] = {
        "FALIZ Files — folders, item opening, and new-folder creation",
        "FALIZ Notes — local note editing and Documents storage",
        "FALIZ Calculator — keyboard arithmetic",
        "FALIZ Screenshot — area and full-screen capture",
        "FALIZ System Monitor — live load, memory, and storage metrics",
        "FALIZ Software Store — safe package catalog hand-off",
        "FALIZ Media Player — VLC-backed local and stream playback",
        "FALIZ Update Center — live component updates without ISO reinstall",
    };
    for (guint i = 0; i < G_N_ELEMENTS(native_app_list); i++) {
        AdwActionRow *row = ADW_ACTION_ROW(adw_action_row_new());
        adw_preferences_row_set_title(ADW_PREFERENCES_ROW(row), native_app_list[i]);
        adw_action_row_add_suffix(row, gtk_image_new_from_icon_name("emblem-ok-symbolic"));
        adw_preferences_group_add(native_apps, GTK_WIDGET(row));
    }

    AdwPreferencesPage *about = ADW_PREFERENCES_PAGE(adw_preferences_page_new());
    adw_preferences_page_set_title(about, "About FALIZ");
    adw_preferences_page_set_icon_name(about, "help-about-symbolic");
    adw_preferences_window_add(window, about);

    AdwPreferencesGroup *identity = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(identity, "FALIZ OS");
    adw_preferences_group_set_description(identity, "A focused Ubuntu-based desktop experience built with GTK4, Libadwaita, KDE Plasma, and Wayland.");
    adw_preferences_page_add(about, identity);
    AdwActionRow *version = ADW_ACTION_ROW(adw_action_row_new());
    adw_preferences_row_set_title(ADW_PREFERENCES_ROW(version), "BUILD 07 KDE");
    adw_action_row_set_subtitle(version, "Ubuntu 24.04 base, KDE Plasma desktop, and FALIZ native application suite");
    adw_preferences_group_add(identity, GTK_WIDGET(version));

    AdwPreferencesGroup *credits = ADW_PREFERENCES_GROUP(adw_preferences_group_new());
    adw_preferences_group_set_title(credits, "Developer credits");
    adw_preferences_group_set_description(credits, "Follow the developer and project community across these platforms.");
    adw_preferences_page_add(about, credits);
    add_credit_row(credits, "Threads", "https://www.threads.com/@ard.sing", "@ard.sing");
    add_credit_row(credits, "Reddit", "https://www.reddit.com/u/gamesiteonline", "u/gamesiteonline");
    add_credit_row(credits, "Instagram", "https://www.instagram.com/ard.sing", "@ard.sing");
    add_credit_row(credits, "WhatsApp channel", "https://whatsapp.com/channel/0029VbChyDUI1rcht5jajL3q", "FALIZ and developer updates");
    add_credit_row(credits, "YouTube", "https://youtube.com/@gamesiteonline?si=2qKZs5YUptHS6cTd", "@gamesiteonline");
    add_credit_row(credits, "Google Play Games", "https://my.play/gamesiteonline", "gamesiteonline");

    gtk_window_present(GTK_WINDOW(window));
}

int main(int argc, char **argv) {
    if (argc > 1 && g_strcmp0(argv[1], "--version") == 0) {
        g_print("FALIZ Settings BUILD 07 KDE 0.7.0\n");
        return 0;
    }
    AdwApplication *app = adw_application_new(APP_ID, G_APPLICATION_DEFAULT_FLAGS);
    g_signal_connect(app, "activate", G_CALLBACK(activate), NULL);
    int status = g_application_run(G_APPLICATION(app), argc, argv);
    g_object_unref(app);
    return status;
}
