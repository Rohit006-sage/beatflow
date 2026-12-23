export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      albums: {
        Row: {
          artist_id: string;
          cover_url: string | null;
          created_at: string;
          id: string;
          search_tsv: unknown;
          title: string;
          updated_at: string;
          year: number | null;
        };
        Insert: {
          artist_id: string;
          cover_url?: string | null;
          created_at?: string;
          id: string;
          search_tsv?: unknown;
          title: string;
          updated_at?: string;
          year?: number | null;
        };
        Update: {
          artist_id?: string;
          cover_url?: string | null;
          created_at?: string;
          id?: string;
          search_tsv?: unknown;
          title?: string;
          updated_at?: string;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "albums_artist_id_fkey";
            columns: ["artist_id"];
            isOneToOne: false;
            referencedRelation: "artists";
            referencedColumns: ["id"];
          },
        ];
      };
      artists: {
        Row: {
          banner_url: string | null;
          bio: string | null;
          cover_url: string | null;
          created_at: string;
          genres: string[];
          id: string;
          monthly_listeners: string | null;
          name: string;
          search_tsv: unknown;
          updated_at: string;
        };
        Insert: {
          banner_url?: string | null;
          bio?: string | null;
          cover_url?: string | null;
          created_at?: string;
          genres?: string[];
          id: string;
          monthly_listeners?: string | null;
          name: string;
          search_tsv?: unknown;
          updated_at?: string;
        };
        Update: {
          banner_url?: string | null;
          bio?: string | null;
          cover_url?: string | null;
          created_at?: string;
          genres?: string[];
          id?: string;
          monthly_listeners?: string | null;
          name?: string;
          search_tsv?: unknown;
          updated_at?: string;
        };
        Relationships: [];
      };
      liked_tracks: {
        Row: {
          liked_at: string;
          track_id: string;
          user_id: string;
        };
        Insert: {
          liked_at?: string;
          track_id: string;
          user_id: string;
        };
        Update: {
          liked_at?: string;
          track_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "liked_tracks_track_id_fkey";
            columns: ["track_id"];
            isOneToOne: false;
            referencedRelation: "tracks";
            referencedColumns: ["id"];
          },
        ];
      };
      listening_history: {
        Row: {
          completed: boolean;
          id: number;
          played_at: string;
          progress_ms: number;
          track_id: string;
          user_id: string;
        };
        Insert: {
          completed?: boolean;
          id?: number;
          played_at?: string;
          progress_ms?: number;
          track_id: string;
          user_id: string;
        };
        Update: {
          completed?: boolean;
          id?: number;
          played_at?: string;
          progress_ms?: number;
          track_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "listening_history_track_id_fkey";
            columns: ["track_id"];
            isOneToOne: false;
            referencedRelation: "tracks";
            referencedColumns: ["id"];
          },
        ];
      };
      playlist_tracks: {
        Row: {
          added_at: string;
          playlist_id: string;
          position: number;
          track_id: string;
        };
        Insert: {
          added_at?: string;
          playlist_id: string;
          position?: number;
          track_id: string;
        };
        Update: {
          added_at?: string;
          playlist_id?: string;
          position?: number;
          track_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "playlist_tracks_playlist_id_fkey";
            columns: ["playlist_id"];
            isOneToOne: false;
            referencedRelation: "playlists";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "playlist_tracks_track_id_fkey";
            columns: ["track_id"];
            isOneToOne: false;
            referencedRelation: "tracks";
            referencedColumns: ["id"];
          },
        ];
      };
      playlists: {
        Row: {
          cover_url: string | null;
          created_at: string;
          curator: string | null;
          description: string | null;
          id: string;
          is_editorial: boolean;
          is_public: boolean;
          owner_id: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          cover_url?: string | null;
          created_at?: string;
          curator?: string | null;
          description?: string | null;
          id?: string;
          is_editorial?: boolean;
          is_public?: boolean;
          owner_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          cover_url?: string | null;
          created_at?: string;
          curator?: string | null;
          description?: string | null;
          id?: string;
          is_editorial?: boolean;
          is_public?: boolean;
          owner_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          display_name: string | null;
          id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      tracks: {
        Row: {
          album_id: string;
          artist_id: string;
          audio_path: string | null;
          created_at: string;
          duration_ms: number;
          explicit: boolean;
          id: string;
          plays: string | null;
          position: number;
          search_tsv: unknown;
          title: string;
          updated_at: string;
        };
        Insert: {
          album_id: string;
          artist_id: string;
          audio_path?: string | null;
          created_at?: string;
          duration_ms?: number;
          explicit?: boolean;
          id: string;
          plays?: string | null;
          position?: number;
          search_tsv?: unknown;
          title: string;
          updated_at?: string;
        };
        Update: {
          album_id?: string;
          artist_id?: string;
          audio_path?: string | null;
          created_at?: string;
          duration_ms?: number;
          explicit?: boolean;
          id?: string;
          plays?: string | null;
          position?: number;
          search_tsv?: unknown;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tracks_album_id_fkey";
            columns: ["album_id"];
            isOneToOne: false;
            referencedRelation: "albums";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tracks_artist_id_fkey";
            columns: ["artist_id"];
            isOneToOne: false;
            referencedRelation: "artists";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_track_to_playlist: {
        Args: { p_playlist_id: string; p_track_id: string };
        Returns: number;
      };
      get_popular_tracks: {
        Args: { limit_count?: number };
        Returns: {
          album_id: string;
          album_title: string;
          artist_id: string;
          artist_name: string;
          audio_path: string;
          cover_url: string;
          duration_ms: number;
          explicit: boolean;
          play_count: number;
          plays: string;
          track_position: number;
          title: string;
          track_id: string;
        }[];
      };
      get_recommended_tracks: {
        Args: { limit_count?: number };
        Returns: {
          affinity: number;
          album_id: string;
          album_title: string;
          artist_id: string;
          artist_name: string;
          audio_path: string;
          cover_url: string;
          duration_ms: number;
          explicit: boolean;
          plays: string;
          track_position: number;
          title: string;
          track_id: string;
        }[];
      };
      remove_track_from_playlist: {
        Args: { p_playlist_id: string; p_track_id: string };
        Returns: undefined;
      };
      reorder_playlist_tracks: {
        Args: { p_playlist_id: string; p_track_ids: string[] };
        Returns: undefined;
      };
      search_catalog: {
        Args: { q: string };
        Returns: {
          cover_url: string;
          id: string;
          kind: string;
          rank: number;
          subtitle: string;
          title: string;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
