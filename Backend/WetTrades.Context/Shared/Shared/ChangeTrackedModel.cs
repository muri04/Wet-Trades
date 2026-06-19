using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WetTrades.Context.Shared
{
    public abstract class ChangeTrackedModel
    {
        [Column(TypeName = "datetime2(3)")]
        virtual public DateTime? CreatedOn { get; set; }

        [StringLength(64)]
        virtual public string? CreatedBy { get; set; }

        [Column(TypeName = "datetime2(3)")]
        virtual public DateTime? UpdatedOn { get; set; }
        
        [StringLength(64)]
        virtual public string? UpdatedBy { get; set; }
    }
}

