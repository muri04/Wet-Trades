using System;
using System.Collections.Generic;
using System.Text;

namespace RnD.Utilities.Filter
{
    public class FilterRequestDTO
    {
        public string select { get; set; } = null;
        public string where { get; set; } = null;
        public dynamic whereParam { get; set; } = null; 
        public string[] includes { get; set; } = null;
        public string orderBy { get; set; } = null;
        public int take { get; set; } = 0;
        public int skip { get; set; } = 0;
    }
}
