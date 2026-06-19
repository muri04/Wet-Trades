using System;
using System.Collections.Generic;
using System.Text;

namespace RnD.Utilities.Filter
{
    public class FilterResultDTO<T>
    {
        public List<T> data { get; set; }
        public int count { get; set; }
    }

        public class UpdateResultDTO<T>
    {
        public List<T> data { get; set; }
        public List<int> IDs { get; set; }
        public int count { get; set; }
    }
}
