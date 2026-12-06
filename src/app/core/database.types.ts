
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "accounts": {
                  Row: {
                    "archived": boolean,"balance_cents": number | null,"balance_date": string | null,"created_at": string,"id": string,"name": string,"role": string,"sort_order": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"balance_cents"?: number | null,"balance_date"?: string | null,"created_at"?: string,"id"?: string,"name": string,"role"?: string,"sort_order"?: number,"user_id"?: string
                  }
                  Update: {
                    "archived"?: boolean,"balance_cents"?: number | null,"balance_date"?: string | null,"created_at"?: string,"id"?: string,"name"?: string,"role"?: string,"sort_order"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"api_tokens": {
                  Row: {
                    "created_at": string,"id": string,"last_used_at": string | null,"name": string,"revoked_at": string | null,"token_hash": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"last_used_at"?: string | null,"name": string,"revoked_at"?: string | null,"token_hash": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"last_used_at"?: string | null,"name"?: string,"revoked_at"?: string | null,"token_hash"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"bank_links": {
                  Row: {
                    "session_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "session_id": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "session_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"buckets": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"sort_order": number,"target_pct": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"sort_order"?: number,"target_pct"?: number,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"sort_order"?: number,"target_pct"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"budget_lines": {
                  Row: {
                    "amount_cents": number,"bucket_id": string | null,"created_at": string,"id": string,"month": string,"name": string,"over_is_good": boolean,"sort_order": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"bucket_id"?: string | null,"created_at"?: string,"id"?: string,"month": string,"name": string,"over_is_good"?: boolean,"sort_order"?: number,"user_id"?: string
                  }
                  Update: {
                    "amount_cents"?: number,"bucket_id"?: string | null,"created_at"?: string,"id"?: string,"month"?: string,"name"?: string,"over_is_good"?: boolean,"sort_order"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "budget_lines_bucket_id_user_id_fkey"
      columns: ["bucket_id","user_id"]
isOneToOne: false
      referencedRelation: "buckets"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"cards": {
                  Row: {
                    "account_id": string,"created_at": string,"id": string,"last4": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "account_id": string,"created_at"?: string,"id"?: string,"last4": string,"user_id"?: string
                  }
                  Update: {
                    "account_id"?: string,"created_at"?: string,"id"?: string,"last4"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cards_account_id_user_id_fkey"
      columns: ["account_id","user_id"]
isOneToOne: false
      referencedRelation: "accounts"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"debts": {
                  Row: {
                    "created_at": string,"first_due_date": string,"id": string,"installment_cents": number,"n_installments": number,"name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"first_due_date": string,"id"?: string,"installment_cents": number,"n_installments": number,"name": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"first_due_date"?: string,"id"?: string,"installment_cents"?: number,"n_installments"?: number,"name"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"ingest_events": {
                  Row: {
                    "app": string,"body": string | null,"client_event_id": string,"created_at": string,"error": string | null,"id": string,"occurred_at": string,"rule_id": string | null,"source": string,"status": string,"subtitle": string | null,"title": string | null,"token_id": string | null,"transaction_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "app": string,"body"?: string | null,"client_event_id": string,"created_at"?: string,"error"?: string | null,"id"?: string,"occurred_at": string,"rule_id"?: string | null,"source"?: string,"status": string,"subtitle"?: string | null,"title"?: string | null,"token_id"?: string | null,"transaction_id"?: string | null,"user_id": string
                  }
                  Update: {
                    "app"?: string,"body"?: string | null,"client_event_id"?: string,"created_at"?: string,"error"?: string | null,"id"?: string,"occurred_at"?: string,"rule_id"?: string | null,"source"?: string,"status"?: string,"subtitle"?: string | null,"title"?: string | null,"token_id"?: string | null,"transaction_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ingest_events_rule_id_fkey"
      columns: ["rule_id"]
isOneToOne: false
      referencedRelation: "parse_rules"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ingest_events_token_id_fkey"
      columns: ["token_id"]
isOneToOne: false
      referencedRelation: "api_tokens"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ingest_events_transaction_id_user_id_fkey"
      columns: ["transaction_id","user_id"]
isOneToOne: false
      referencedRelation: "transactions"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"merchant_aliases": {
                  Row: {
                    "created_at": string,"id": string,"ignored": boolean,"match_type": string,"merchant_id": string | null,"pattern": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"ignored"?: boolean,"match_type"?: string,"merchant_id"?: string | null,"pattern": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"ignored"?: boolean,"match_type"?: string,"merchant_id"?: string | null,"pattern"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "merchant_aliases_merchant_id_user_id_fkey"
      columns: ["merchant_id","user_id"]
isOneToOne: false
      referencedRelation: "merchants"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"merchants": {
                  Row: {
                    "ask_each_time": boolean,"created_at": string,"default_line_name": string | null,"id": string,"name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ask_each_time"?: boolean,"created_at"?: string,"default_line_name"?: string | null,"id"?: string,"name": string,"user_id"?: string
                  }
                  Update: {
                    "ask_each_time"?: boolean,"created_at"?: string,"default_line_name"?: string | null,"id"?: string,"name"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"parse_rules": {
                  Row: {
                    "action": string,"amount_regex": string | null,"app": string,"card_regex": string | null,"created_at": string,"id": string,"line_name": string | null,"match_regex": string,"merchant_regex": string | null,"priority": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"amount_regex"?: string | null,"app": string,"card_regex"?: string | null,"created_at"?: string,"id"?: string,"line_name"?: string | null,"match_regex": string,"merchant_regex"?: string | null,"priority"?: number,"user_id"?: string
                  }
                  Update: {
                    "action"?: string,"amount_regex"?: string | null,"app"?: string,"card_regex"?: string | null,"created_at"?: string,"id"?: string,"line_name"?: string | null,"match_regex"?: string,"merchant_regex"?: string | null,"priority"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"people": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"settings": {
                  Row: {
                    "created_at": string,"go_live_month": string,"opening_residual_cents": number,"savings_bucket_id": string | null,"user_id": string,"wishlist_bucket_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"go_live_month"?: string,"opening_residual_cents"?: number,"savings_bucket_id"?: string | null,"user_id"?: string,"wishlist_bucket_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"go_live_month"?: string,"opening_residual_cents"?: number,"savings_bucket_id"?: string | null,"user_id"?: string,"wishlist_bucket_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "settings_savings_bucket_id_user_id_fkey"
      columns: ["savings_bucket_id","user_id"]
isOneToOne: false
      referencedRelation: "buckets"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "settings_wishlist_bucket_id_user_id_fkey"
      columns: ["wishlist_bucket_id","user_id"]
isOneToOne: false
      referencedRelation: "buckets"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"shared_entries": {
                  Row: {
                    "amount_cents": number,"created_at": string,"description": string,"entry_date": string,"id": string,"person_id": string,"settled": boolean,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"created_at"?: string,"description": string,"entry_date"?: string,"id"?: string,"person_id": string,"settled"?: boolean,"user_id"?: string
                  }
                  Update: {
                    "amount_cents"?: number,"created_at"?: string,"description"?: string,"entry_date"?: string,"id"?: string,"person_id"?: string,"settled"?: boolean,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "shared_entries_person_id_user_id_fkey"
      columns: ["person_id","user_id"]
isOneToOne: false
      referencedRelation: "people"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"tags": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"transaction_tags": {
                  Row: {
                    "tag_id": string,"transaction_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "tag_id": string,"transaction_id": string,"user_id"?: string
                  }
                  Update: {
                    "tag_id"?: string,"transaction_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transaction_tags_tag_id_user_id_fkey"
      columns: ["tag_id","user_id"]
isOneToOne: false
      referencedRelation: "tags"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "transaction_tags_transaction_id_user_id_fkey"
      columns: ["transaction_id","user_id"]
isOneToOne: false
      referencedRelation: "transactions"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"transactions": {
                  Row: {
                    "account_id": string,"amount_cents": number,"booking_date": string,"created_at": string,"id": string,"line_id": string | null,"merchant_id": string | null,"merchant_raw": string | null,"month": string | null,"note": string | null,"occurred_at": string,"review_reason": string | null,"source": string,"split_group_id": string | null,"status": string,"transfer_group_id": string | null,"user_id": string,"value_date": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "account_id": string,"amount_cents": number,"booking_date"?: string,"created_at"?: string,"id"?: string,"line_id"?: string | null,"merchant_id"?: string | null,"merchant_raw"?: string | null,"month"?: never,"note"?: string | null,"occurred_at"?: string,"review_reason"?: string | null,"source"?: string,"split_group_id"?: string | null,"status"?: string,"transfer_group_id"?: string | null,"user_id"?: string,"value_date"?: string | null
                  }
                  Update: {
                    "account_id"?: string,"amount_cents"?: number,"booking_date"?: string,"created_at"?: string,"id"?: string,"line_id"?: string | null,"merchant_id"?: string | null,"merchant_raw"?: string | null,"month"?: never,"note"?: string | null,"occurred_at"?: string,"review_reason"?: string | null,"source"?: string,"split_group_id"?: string | null,"status"?: string,"transfer_group_id"?: string | null,"user_id"?: string,"value_date"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_account_id_user_id_fkey"
      columns: ["account_id","user_id"]
isOneToOne: false
      referencedRelation: "accounts"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "transactions_line_id_user_id_fkey"
      columns: ["line_id","user_id"]
isOneToOne: false
      referencedRelation: "budget_lines"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "transactions_merchant_id_user_id_fkey"
      columns: ["merchant_id","user_id"]
isOneToOne: false
      referencedRelation: "merchants"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"wishlist_items": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"note": string | null,"price_cents": number,"priority": number,"transaction_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"note"?: string | null,"price_cents": number,"priority"?: number,"transaction_id"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"note"?: string | null,"price_cents"?: number,"priority"?: number,"transaction_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wishlist_items_transaction_id_user_id_fkey"
      columns: ["transaction_id","user_id"]
isOneToOne: false
      referencedRelation: "transactions"
      referencedColumns: ["id","user_id"]
    }
                  ]
                }
          }
          Views: {
            "account_balances": {
                  Row: {
                    "account_id": string | null,"current_cents": number | null
                  }
                  ComputedFields: never
                  Insert: {
                           "account_id"?: string | null,"current_cents"?: never
                         }
                        Update: {
                           "account_id"?: string | null,"current_cents"?: never
                         }
                        Relationships: [
                    
                  ]
                },"account_moves": {
                  Row: {
                    "account_id": string | null,"amount_cents": number | null,"booking_date": string | null,"month": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"merchant_inbox": {
                  Row: {
                    "example": string | null,"key": string | null,"last_date": string | null,"n": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"month_actuals": {
                  Row: {
                    "actual_cents": number | null,"line_id": string | null,"month": string | null,"n": number | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "transactions_line_id_user_id_fkey"
      columns: ["line_id","user_id"]
isOneToOne: false
      referencedRelation: "budget_lines"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"person_balances": {
                  Row: {
                    "balance_cents": number | null,"person_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "apply_merchant_rule":
{ Args: { "p_merchant_id": string }; Returns: number
                           },
"assign_like":
{ Args: { "p_transaction_id": string }; Returns: Json
                           },
"budget_restore":
{ Args: { "p_delete": (string)[],"p_lines": Json,"p_links": Json }; Returns: undefined
                           },
"budget_snapshot":
{ Args: { "p_from": string,"p_until": string }; Returns: Json
                           },
"chart_data":
{ Args: { "p_from": string,"p_to": string,"p_today"?: string }; Returns: Json
                           },
"complete_event":
{ Args: { "p_amount_cents": number,"p_event_id": string }; Returns: string
                           },
"create_transfer":
{ Args: { "p_amount_cents": number,"p_booking_date"?: string,"p_from": string,"p_id": string,"p_note"?: string,"p_to": string }; Returns: undefined
                           },
"debt_plan":
{ Args: { "p_today"?: string }; Returns: {
              "first_due_date": string,"id": string,"installment_cents": number,"last_due_date": string,"n_installments": number,"name": string,"next_due_date": string,"paid": number,"remaining_cents": number
            }[]
                           },
"due_in_month":
{ Args: { "p_day": number,"p_month": string }; Returns: string
                           },
"ensure_month_lines":
{ Args: { "p_month": string,"p_user"?: string }; Returns: number
                           },
"find_line":
{ Args: { "p_date": string,"p_name": string,"p_user": string }; Returns: string
                           },
"ingest":
{ Args: { "app": string,"body"?: string,"event_id": string,"occurred_at": string,"subtitle"?: string,"title"?: string,"token": string }; Returns: Json
                           },
"link_alias":
{ Args: { "p_contains": boolean,"p_name": string,"p_pattern": string }; Returns: number
                           },
"merchant_key":
{ Args: { "p_raw": string }; Returns: string
                           },
"month_overview":
{ Args: { "p_month": string,"p_today"?: string }; Returns: Json
                           },
"reprocess_event":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"reprocess_events":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"reserve_side_line":
{ Args: { "p_date": string,"p_user": string,"p_withdrawal": boolean }; Returns: string
                           },
"savings_line":
{ Args: { "p_date": string,"p_user": string }; Returns: string
                           },
"test_parse":
{ Args: { "p_amount": string,"p_app": string,"p_card": string,"p_match": string,"p_merchant": string }; Returns: {
              "amount_cents": number,"card": string,"matched": boolean,"merchant": string,"notification": string,"occurred_at": string
            }[]
                           },
"undo_assign_like":
{ Args: { "p_result": Json }; Returns: undefined
                           },
"year_grid":
{ Args: { "p_today"?: string,"p_year": number }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
