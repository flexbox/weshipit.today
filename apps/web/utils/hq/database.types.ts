export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.18';
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      audience_snapshots: {
        Row: {
          channel: string;
          exact: boolean;
          id: string;
          source: string;
          taken_at: string;
          value: number;
        };
        ComputedFields: never;
        Insert: {
          channel: string;
          exact?: boolean;
          id?: string;
          source: string;
          taken_at?: string;
          value: number;
        };
        Update: {
          channel?: string;
          exact?: boolean;
          id?: string;
          source?: string;
          taken_at?: string;
          value?: number;
        };
        Relationships: [];
      };
      business_actions: {
        Row: {
          business_id: string;
          cancelled_at: string | null;
          channel: string | null;
          contact_id: string | null;
          created_at: string;
          done_at: string | null;
          draft_body: string | null;
          draft_subject: string | null;
          due_at: string;
          id: string;
          kind: string;
          signal: string | null;
          snoozed_until: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          cancelled_at?: string | null;
          channel?: string | null;
          contact_id?: string | null;
          created_at?: string;
          done_at?: string | null;
          draft_body?: string | null;
          draft_subject?: string | null;
          due_at?: string;
          id?: string;
          kind: string;
          signal?: string | null;
          snoozed_until?: string | null;
          updated_at?: string;
        };
        Update: {
          business_id?: string;
          cancelled_at?: string | null;
          channel?: string | null;
          contact_id?: string | null;
          created_at?: string;
          done_at?: string | null;
          draft_body?: string | null;
          draft_subject?: string | null;
          due_at?: string;
          id?: string;
          kind?: string;
          signal?: string | null;
          snoozed_until?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'business_actions_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'business_actions_contact_id_fkey';
            columns: ['contact_id'];
            isOneToOne: false;
            referencedRelation: 'business_contacts';
            referencedColumns: ['id'];
          },
        ];
      };
      business_activities: {
        Row: {
          actor: string;
          business_id: string;
          created_at: string;
          detail: NonNullable<Json>;
          id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          actor: string;
          business_id: string;
          created_at?: string;
          detail?: NonNullable<Json>;
          id?: string;
          type: string;
        };
        Update: {
          actor?: string;
          business_id?: string;
          created_at?: string;
          detail?: NonNullable<Json>;
          id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'business_activities_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
        ];
      };
      business_contacts: {
        Row: {
          business_id: string;
          created_at: string;
          email: string | null;
          email_status: string;
          first_name: string;
          hunter_checked_at: string | null;
          hunter_score: number | null;
          id: string;
          is_primary: boolean;
          last_name: string;
          linkedin_url: string | null;
          opted_out: boolean;
          source: string;
          source_fetched_at: string;
          source_url: string;
          title: string | null;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          created_at?: string;
          email?: string | null;
          email_status?: string;
          first_name: string;
          hunter_checked_at?: string | null;
          hunter_score?: number | null;
          id?: string;
          is_primary?: boolean;
          last_name: string;
          linkedin_url?: string | null;
          opted_out?: boolean;
          source: string;
          source_fetched_at?: string;
          source_url: string;
          title?: string | null;
        };
        Update: {
          business_id?: string;
          created_at?: string;
          email?: string | null;
          email_status?: string;
          first_name?: string;
          hunter_checked_at?: string | null;
          hunter_score?: number | null;
          id?: string;
          is_primary?: boolean;
          last_name?: string;
          linkedin_url?: string | null;
          opted_out?: boolean;
          source?: string;
          source_fetched_at?: string;
          source_url?: string;
          title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'business_contacts_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
        ];
      };
      business_job_postings: {
        Row: {
          business_id: string;
          check_failures: number;
          expired_reason: string | null;
          first_seen_at: string;
          id: string;
          last_checked_at: string | null;
          last_seen_at: string;
          source: string;
          status: string;
          title: string;
          url: string;
          valid_through: string | null;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          check_failures?: number;
          expired_reason?: string | null;
          first_seen_at?: string;
          id?: string;
          last_checked_at?: string | null;
          last_seen_at?: string;
          source: string;
          status?: string;
          title: string;
          url: string;
          valid_through?: string | null;
        };
        Update: {
          business_id?: string;
          check_failures?: number;
          expired_reason?: string | null;
          first_seen_at?: string;
          id?: string;
          last_checked_at?: string | null;
          last_seen_at?: string;
          source?: string;
          status?: string;
          title?: string;
          url?: string;
          valid_through?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'business_job_postings_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
        ];
      };
      business_task_heartbeat: {
        Row: {
          id: boolean;
          last_call_at: string;
          launch_session_url: string | null;
          launched_at: string;
        };
        ComputedFields: never;
        Insert: {
          id?: boolean;
          last_call_at?: string;
          launch_session_url?: string | null;
          launched_at?: string;
        };
        Update: {
          id?: boolean;
          last_call_at?: string;
          launch_session_url?: string | null;
          launched_at?: string;
        };
        Relationships: [];
      };
      businesses: {
        Row: {
          city: string | null;
          contacted_at: string | null;
          created_at: string;
          disqualified_reason: string | null;
          domain: string;
          headcount: number | null;
          id: string;
          last_funding_amount_eur: number | null;
          last_funding_date: string | null;
          last_funding_source_url: string | null;
          name: string;
          note: string | null;
          remind_at: string | null;
          remote_friendly: boolean | null;
          rn_confirmed: boolean;
          rn_evidence_url: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          city?: string | null;
          contacted_at?: string | null;
          created_at?: string;
          disqualified_reason?: string | null;
          domain: string;
          headcount?: number | null;
          id?: string;
          last_funding_amount_eur?: number | null;
          last_funding_date?: string | null;
          last_funding_source_url?: string | null;
          name: string;
          note?: string | null;
          remind_at?: string | null;
          remote_friendly?: boolean | null;
          rn_confirmed?: boolean;
          rn_evidence_url?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          city?: string | null;
          contacted_at?: string | null;
          created_at?: string;
          disqualified_reason?: string | null;
          domain?: string;
          headcount?: number | null;
          id?: string;
          last_funding_amount_eur?: number | null;
          last_funding_date?: string | null;
          last_funding_source_url?: string | null;
          name?: string;
          note?: string | null;
          remind_at?: string | null;
          remote_friendly?: boolean | null;
          rn_confirmed?: boolean;
          rn_evidence_url?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      hunter_usage: {
        Row: {
          business_id: string | null;
          created_at: string;
          credits: number;
          endpoint: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          business_id?: string | null;
          created_at?: string;
          credits: number;
          endpoint: string;
          id?: string;
        };
        Update: {
          business_id?: string | null;
          created_at?: string;
          credits?: number;
          endpoint?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'hunter_usage_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
        ];
      };
      lead_magnets: {
        Row: {
          bullets: string[];
          content_md: string;
          created_at: string;
          id: string;
          pitch: string;
          published: boolean;
          slug: string;
          title: string;
          updated_at: string;
          views: number;
        };
        ComputedFields: never;
        Insert: {
          bullets?: string[];
          content_md: string;
          created_at?: string;
          id?: string;
          pitch: string;
          published?: boolean;
          slug: string;
          title: string;
          updated_at?: string;
          views?: number;
        };
        Update: {
          bullets?: string[];
          content_md?: string;
          created_at?: string;
          id?: string;
          pitch?: string;
          published?: boolean;
          slug?: string;
          title?: string;
          updated_at?: string;
          views?: number;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          access_token: string;
          consent_text: string | null;
          created_at: string;
          email: string;
          first_name: string | null;
          followup_sent_at: string | null;
          followup_status: string;
          id: string;
          lead_magnet_id: string | null;
          marketing_consent: boolean;
          meta: NonNullable<Json>;
          referrer: string | null;
          source: string;
          unsubscribe_token: string;
          unsubscribed_at: string | null;
          utm_campaign: string | null;
          utm_medium: string | null;
          utm_source: string | null;
        };
        ComputedFields: never;
        Insert: {
          access_token?: string;
          consent_text?: string | null;
          created_at?: string;
          email: string;
          first_name?: string | null;
          followup_sent_at?: string | null;
          followup_status?: string;
          id?: string;
          lead_magnet_id?: string | null;
          marketing_consent?: boolean;
          meta?: NonNullable<Json>;
          referrer?: string | null;
          source: string;
          unsubscribe_token?: string;
          unsubscribed_at?: string | null;
          utm_campaign?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
        };
        Update: {
          access_token?: string;
          consent_text?: string | null;
          created_at?: string;
          email?: string;
          first_name?: string | null;
          followup_sent_at?: string | null;
          followup_status?: string;
          id?: string;
          lead_magnet_id?: string | null;
          marketing_consent?: boolean;
          meta?: NonNullable<Json>;
          referrer?: string | null;
          source?: string;
          unsubscribe_token?: string;
          unsubscribed_at?: string | null;
          utm_campaign?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'leads_lead_magnet_id_fkey';
            columns: ['lead_magnet_id'];
            isOneToOne: false;
            referencedRelation: 'lead_magnets';
            referencedColumns: ['id'];
          },
        ];
      };
      login_cooldown: {
        Row: {
          id: boolean;
          last_sent_at: string;
        };
        ComputedFields: never;
        Insert: {
          id?: boolean;
          last_sent_at?: string;
        };
        Update: {
          id?: boolean;
          last_sent_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      claim_login_slot: {
        Args: { cooldown_seconds?: number };
        Returns: boolean;
      };
      increment_views: { Args: { p_slug: string }; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
