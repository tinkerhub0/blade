export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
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
      advances: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          org_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          org_id: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          org_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "advances_org_id_user_id_fkey";
            columns: ["org_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "org_members";
            referencedColumns: ["org_id", "user_id"];
          },
        ];
      };
      budget_entries: {
        Row: {
          amount: number;
          created_at: string;
          created_by: string;
          id: string;
          kind: Database["public"]["Enums"]["budget_kind"];
          org_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          created_by: string;
          id?: string;
          kind: Database["public"]["Enums"]["budget_kind"];
          org_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          created_by?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["budget_kind"];
          org_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "budget_entries_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "budget_entries_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "orgs";
            referencedColumns: ["id"];
          },
        ];
      };
      donations: {
        Row: {
          amount: number;
          created_at: string;
          decided_at: string | null;
          donor_name: string | null;
          id: string;
          message: string | null;
          org_id: string;
          reference: string;
          status: Database["public"]["Enums"]["donation_status"];
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          decided_at?: string | null;
          donor_name?: string | null;
          id?: string;
          message?: string | null;
          org_id: string;
          reference?: string;
          status?: Database["public"]["Enums"]["donation_status"];
        };
        Update: {
          amount?: number;
          created_at?: string;
          decided_at?: string | null;
          donor_name?: string | null;
          id?: string;
          message?: string | null;
          org_id?: string;
          reference?: string;
          status?: Database["public"]["Enums"]["donation_status"];
        };
        Relationships: [
          {
            foreignKeyName: "donations_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "orgs";
            referencedColumns: ["id"];
          },
        ];
      };
      join_requests: {
        Row: {
          created_at: string;
          org_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          org_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          org_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "join_requests_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "orgs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "join_requests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      org_invites: {
        Row: {
          org_id: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          org_id: string;
          token?: string;
        };
        Update: {
          org_id?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_invites_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: true;
            referencedRelation: "orgs";
            referencedColumns: ["id"];
          },
        ];
      };
      org_members: {
        Row: {
          joined_at: string;
          org_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          joined_at?: string;
          org_id: string;
          user_id: string;
        };
        Update: {
          joined_at?: string;
          org_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "orgs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "org_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      orgs: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          owner_id: string;
          slug: string;
          visibility: Database["public"]["Enums"]["org_visibility"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          owner_id: string;
          slug: string;
          visibility: Database["public"]["Enums"]["org_visibility"];
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          owner_id?: string;
          slug?: string;
          visibility?: Database["public"]["Enums"]["org_visibility"];
        };
        Relationships: [
          {
            foreignKeyName: "orgs_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      payment_details: {
        Row: {
          account_name: string | null;
          account_number: string | null;
          ifsc: string | null;
          method: Database["public"]["Enums"]["payment_method"];
          updated_at: string;
          upi_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          account_name?: string | null;
          account_number?: string | null;
          ifsc?: string | null;
          method: Database["public"]["Enums"]["payment_method"];
          updated_at?: string;
          upi_id?: string | null;
          user_id: string;
        };
        Update: {
          account_name?: string | null;
          account_number?: string | null;
          ifsc?: string | null;
          method?: Database["public"]["Enums"]["payment_method"];
          updated_at?: string;
          upi_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payment_details_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id: string;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      receipts: {
        Row: {
          amount: number;
          decided_at: string | null;
          file_path: string;
          from_advance: number;
          id: string;
          org_id: string;
          owed: number;
          paid_at: string | null;
          payment_reference: string | null;
          receipt_date: string | null;
          review_note: string | null;
          status: Database["public"]["Enums"]["receipt_status"];
          submitted_at: string;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          decided_at?: string | null;
          file_path: string;
          from_advance?: number;
          id?: string;
          org_id: string;
          owed?: number;
          paid_at?: string | null;
          payment_reference?: string | null;
          receipt_date?: string | null;
          review_note?: string | null;
          status?: Database["public"]["Enums"]["receipt_status"];
          submitted_at?: string;
          title: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          decided_at?: string | null;
          file_path?: string;
          from_advance?: number;
          id?: string;
          org_id?: string;
          owed?: number;
          paid_at?: string | null;
          payment_reference?: string | null;
          receipt_date?: string | null;
          review_note?: string | null;
          status?: Database["public"]["Enums"]["receipt_status"];
          submitted_at?: string;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "receipts_org_id_user_id_fkey";
            columns: ["org_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "org_members";
            referencedColumns: ["org_id", "user_id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_invite: { Args: { p_token: string }; Returns: string };
      answer_donation: {
        Args: { p_donation: string; p_received: boolean };
        Returns: undefined;
      };
      answer_join_request: {
        Args: { p_accept: boolean; p_org: string; p_user: string };
        Returns: undefined;
      };
      approve_receipt: { Args: { p_receipt: string }; Returns: undefined };
      create_org: {
        Args: {
          p_budget: number;
          p_name: string;
          p_visibility: Database["public"]["Enums"]["org_visibility"];
        };
        Returns: string;
      };
      donate: {
        Args: {
          p_amount: number;
          p_message: string;
          p_name: string;
          p_slug: string;
        };
        Returns: {
          owner_name: string;
          reference: string;
          upi_id: string;
        }[];
      };
      get_ledger: {
        Args: { p_slug: string };
        Returns: {
          amount: number;
          at: string;
          balance: number;
          id: string;
          kind: string;
          message: string;
          person: string;
          receipt_id: string;
          status: string;
          title: string;
        }[];
      };
      get_members: {
        Args: { p_org: string };
        Returns: {
          approved: number;
          given: number;
          holding: number;
          in_review: number;
          is_owner: boolean;
          name: string;
          owed: number;
          used: number;
          user_id: string;
        }[];
      };
      get_org: {
        Args: { p_slug: string };
        Returns: {
          balance: number;
          budget_set: number;
          donated: number;
          donors: number;
          free: number;
          has_requested: boolean;
          held: number;
          id: string;
          is_member: boolean;
          is_owner: boolean;
          members: number;
          name: string;
          owner_id: string;
          owner_name: string;
          owner_takes_upi: boolean;
          raised: boolean;
          slug: string;
          spent: number;
          visibility: Database["public"]["Enums"]["org_visibility"];
        }[];
      };
      give_advance: {
        Args: { p_amount: number; p_org: string; p_user: string };
        Returns: undefined;
      };
      mark_paid: {
        Args: { p_org: string; p_receipts: string[]; p_reference: string };
        Returns: undefined;
      };
      my_orgs: {
        Args: Record<PropertyKey, never>;
        Returns: {
          balance: number;
          budget: number;
          free: number;
          held: number;
          holding: number;
          i_owe: number;
          id: string;
          is_owner: boolean;
          name: string;
          owed_to_me: number;
          slug: string;
          spent: number;
          to_confirm: number;
          to_fix: number;
          to_join: number;
          to_review: number;
          visibility: Database["public"]["Enums"]["org_visibility"];
        }[];
      };
      peek_invite: {
        Args: { p_token: string };
        Returns: {
          is_member: boolean;
          members: number;
          name: string;
          owner_name: string;
          slug: string;
        }[];
      };
      raise_budget: {
        Args: { p_amount: number; p_org: string };
        Returns: undefined;
      };
      request_to_join: { Args: { p_slug: string }; Returns: undefined };
      send_back_receipt: {
        Args: { p_note: string; p_receipt: string };
        Returns: undefined;
      };
      set_visibility: {
        Args: {
          p_org: string;
          p_visibility: Database["public"]["Enums"]["org_visibility"];
        };
        Returns: undefined;
      };
      submit_receipt: {
        Args: {
          p_amount: number;
          p_date: string;
          p_file_path: string;
          p_fix?: string;
          p_org: string;
          p_title: string;
        };
        Returns: string;
      };
    };
    Enums: {
      budget_kind: "start" | "raise";
      donation_status: "pending" | "received" | "dismissed";
      org_visibility: "invite" | "public";
      payment_method: "upi" | "bank";
      receipt_status: "pending" | "approved" | "sent_back";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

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
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      budget_kind: ["start", "raise"],
      donation_status: ["pending", "received", "dismissed"],
      org_visibility: ["invite", "public"],
      payment_method: ["upi", "bank"],
      receipt_status: ["pending", "approved", "sent_back"],
    },
  },
} as const;
