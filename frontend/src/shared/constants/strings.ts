/**
 * Centralized string constants for i18n-ready text management
 * All user-facing strings should be defined here for easy localization
 */

export const STRINGS = {
  // Common actions
  actions: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    update: 'Update',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    import: 'Import',
    confirm: 'Confirm',
    view: 'View',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    submit: 'Submit',
    reset: 'Reset',
    clear: 'Clear',
  },

  // Entity names
  entities: {
    project: 'Project',
    projects: 'Projects',
    subcontractor: 'Subcontractor',
    subcontractors: 'Subcontractors',
    subcontract: 'Subcontract',
    subcontracts: 'Subcontracts',
    trade: 'Trade',
    trades: 'Trades',
    tradeItem: 'Trade Item',
    tradeItems: 'Trade Items',
    user: 'User',
    users: 'Users',
    responsibility: 'Responsibility',
    responsibilities: 'Responsibilities',
    alert: 'Alert',
    alerts: 'Alerts',
    report: 'Report',
    reports: 'Reports',
  },

  // Status labels
  status: {
    active: 'Active',
    inactive: 'Inactive',
    pending: 'Pending',
    completed: 'Completed',
    cancelled: 'Cancelled',
    draft: 'Draft',
  },

  // Error messages
  errors: {
    generic: 'An unexpected error occurred',
    network: 'Network error. Please check your connection.',
    unauthorized: 'You are not authorized to perform this action',
    notFound: 'The requested resource was not found',
    validation: 'Please check your input and try again',
    required: 'This field is required',
    invalidFormat: 'Invalid format',
  },

  // Success messages
  success: {
    created: (entity: string) => `${entity} created successfully`,
    updated: (entity: string) => `${entity} updated successfully`,
    deleted: (entity: string) => `${entity} deleted successfully`,
    saved: 'Changes saved successfully',
    imported: 'Data imported successfully',
    exported: 'Data exported successfully',
  },

  // Confirmation messages
  confirmations: {
    delete: (entity: string) => `Are you sure you want to delete this ${entity}?`,
    deleteMultiple: (count: number, entity: string) => 
      `Are you sure you want to delete ${count} ${entity}? This action cannot be undone.`,
    unsavedChanges: 'You have unsaved changes. Are you sure you want to leave?',
  },

  // Loading messages
  loading: {
    default: 'Loading...',
    saving: 'Saving...',
    deleting: 'Deleting...',
    importing: 'Importing...',
    exporting: 'Exporting...',
  },
} as const;
