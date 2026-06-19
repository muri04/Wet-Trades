using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WetTrades.Context.Shared
{
    public abstract class PrimaryModel : ChangeTrackedModel
    {
        //[Key]
        public int ID { get; set; }
    }
}

